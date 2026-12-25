import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { LightingManager } from './LightingManager.ts';
import { HotspotManager } from './HotspotManager.ts';
import { getProceduralTexture } from './ProceduralTextures.ts';
import {
  createLoungeChair,
  createCyberDrone,
  createHeadphones,
  createSmartwatch,
  createNordicVase,
  calculateModelMetadata,
} from './ProceduralModels.ts';
import {
  Annotation,
  LightingSettings,
  MaterialSettings,
  ModelMetadata,
  ViewerConfig,
} from '../types/viewer.ts';

export class ViewerEngine {
  public scene: THREE.Scene;
  public camera: THREE.PerspectiveCamera;
  public renderer: THREE.WebGLRenderer;
  public controls: OrbitControls;
  public lightingManager: LightingManager;
  public hotspotManager: HotspotManager;

  private container: HTMLElement;
  private currentModelGroup: THREE.Group | null = null;
  private primaryMeshes: THREE.Mesh[] = [];
  private contactShadow: THREE.Mesh;
  private gltfLoader: GLTFLoader;
  private isSoftwareGl: boolean;
  private animationFrameId: number = 0;
  private clock: THREE.Clock;

  // Camera transition state
  private isTransitioningCamera: boolean = false;
  private targetCamPos = new THREE.Vector3();
  private targetCamLookAt = new THREE.Vector3();

  // Raycaster for hotspot placement & interaction
  private raycaster = new THREE.Raycaster();
  private mouse = new THREE.Vector2();

  // Callbacks
  public onModelLoaded?: (metadata: ModelMetadata) => void;
  public onScreenPositionsUpdate?: (positions: Array<{ id: string; screenX: number; screenY: number; visible: boolean }>) => void;

  constructor(container: HTMLElement) {
    this.container = container;
    this.clock = new THREE.Clock();

    // 1. Detect Software WebGL
    this.isSoftwareGl = (() => {
      const gl = document.createElement('canvas').getContext('webgl2');
      if (!gl) return true;
      const ext = gl.getExtension('WEBGL_debug_renderer_info');
      const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
      const gpu = String(gl.getParameter(param));
      gl.getExtension('WEBGL_lose_context')?.loseContext();
      return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
    })();

    // 2. Scene
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color('#0d1117');

    // 3. Camera
    const aspect = container.clientWidth / Math.max(container.clientHeight, 1);
    this.camera = new THREE.PerspectiveCamera(45, aspect, 0.05, 100);
    this.camera.position.set(1.8, 1.4, 2.4);

    // 4. Modern WebGL Renderer
    this.renderer = new THREE.WebGLRenderer({
      antialias: !this.isSoftwareGl,
      powerPreference: 'high-performance',
      preserveDrawingBuffer: true, // Needed for screenshot export
    });
    this.renderer.setSize(container.clientWidth, container.clientHeight);
    this.renderer.setPixelRatio(this.isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.1;
    this.renderer.shadowMap.enabled = !this.isSoftwareGl;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    container.appendChild(this.renderer.domElement);

    // 5. OrbitControls (Rotate, Zoom, Pan)
    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.05;
    this.controls.maxDistance = 15;
    this.controls.minDistance = 0.3;
    this.controls.target.set(0, 0.4, 0);

    // Stop scripted camera transition if user manually touches controls
    this.controls.addEventListener('start', () => {
      this.isTransitioningCamera = false;
    });

    // 6. Lighting Manager
    this.lightingManager = new LightingManager(this.scene, this.renderer);

    // 7. Hotspot Manager
    this.hotspotManager = new HotspotManager(this.scene, this.camera, container);

    // 8. Ground Contact Shadow
    this.contactShadow = this.createContactShadow();
    this.scene.add(this.contactShadow);

    // 9. Loaders
    this.gltfLoader = new GLTFLoader();

    // 10. Start Animation Loop
    this.startLoop();

    // 11. Window Resize listener
    window.addEventListener('resize', this.handleResize);
  }

  private createContactShadow(): THREE.Mesh {
    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 256;
    const ctx = canvas.getContext('2d')!;
    const gradient = ctx.createRadialGradient(128, 128, 10, 128, 128, 120);
    gradient.addColorStop(0, 'rgba(0, 0, 0, 0.65)');
    gradient.addColorStop(0.5, 'rgba(0, 0, 0, 0.25)');
    gradient.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, 256, 256);

    const shadowTex = new THREE.CanvasTexture(canvas);
    shadowTex.colorSpace = THREE.SRGBColorSpace;

    const planeGeom = new THREE.PlaneGeometry(2.5, 2.5);
    const planeMat = new THREE.MeshBasicMaterial({
      map: shadowTex,
      transparent: true,
      opacity: 0.8,
      depthWrite: false,
    });
    planeMat.polygonOffset = true;
    planeMat.polygonOffsetFactor = -1;

    const mesh = new THREE.Mesh(planeGeom, planeMat);
    mesh.rotation.x = -Math.PI / 2;
    mesh.position.y = 0.002;
    return mesh;
  }

  private handleResize = () => {
    if (!this.container || !this.renderer) return;
    const width = this.container.clientWidth;
    const height = this.container.clientHeight;
    this.camera.aspect = width / Math.max(height, 1);
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(width, height);
  };

  private startLoop() {
    const tick = () => {
      this.animationFrameId = requestAnimationFrame(tick);
      const delta = this.clock.getDelta();

      // Smooth camera transition if active
      if (this.isTransitioningCamera) {
        this.camera.position.lerp(this.targetCamPos, 0.08);
        this.controls.target.lerp(this.targetCamLookAt, 0.08);

        if (
          this.camera.position.distanceTo(this.targetCamPos) < 0.02 &&
          this.controls.target.distanceTo(this.targetCamLookAt) < 0.02
        ) {
          this.isTransitioningCamera = false;
        }
      }

      this.controls.update();

      // Update hotspot billboards to face camera
      this.hotspotManager.updateFacing(this.camera.position);

      // Render
      this.renderer.render(this.scene, this.camera);

      // Notify hotspot screen positions to React overlay
      if (this.onScreenPositionsUpdate && this.hotspotManager.hotspotGroup.children.length > 0) {
        // Collect annotations
        const annotations = this.hotspotManager.hotspotGroup.children.map((c) => ({
          id: (c.userData as any).annotationId,
          title: '',
          description: '',
          position: { x: c.position.x, y: c.position.y, z: c.position.z },
        }));
        const positions = this.hotspotManager.getScreenPositions(annotations);
        this.onScreenPositionsUpdate(positions);
      }
    };

    tick();
  }

  /**
   * Load model from URL (procedural:// or http/file URL)
   */
  public async loadModel(fileUrl: string): Promise<ModelMetadata> {
    // Clean up current model
    if (this.currentModelGroup) {
      this.scene.remove(this.currentModelGroup);
      this.currentModelGroup.traverse((child) => {
        if ((child as THREE.Mesh).isMesh) {
          const mesh = child as THREE.Mesh;
          mesh.geometry?.dispose();
          if (Array.isArray(mesh.material)) {
            mesh.material.forEach((m) => m.dispose());
          } else {
            mesh.material?.dispose();
          }
        }
      });
      this.currentModelGroup = null;
      this.primaryMeshes = [];
    }

    let modelGroup: THREE.Group;
    let metadata: ModelMetadata;

    if (fileUrl.startsWith('procedural://')) {
      const type = fileUrl.replace('procedural://', '');
      let buildResult;
      switch (type) {
        case 'chair':
          buildResult = createLoungeChair();
          break;
        case 'drone':
          buildResult = createCyberDrone();
          break;
        case 'headphones':
          buildResult = createHeadphones();
          break;
        case 'watch':
          buildResult = createSmartwatch();
          break;
        case 'vase':
        default:
          buildResult = createNordicVase();
          break;
      }
      modelGroup = buildResult.group;
      this.primaryMeshes = buildResult.primaryMeshes;
      metadata = buildResult.metadata;
    } else {
      // Load standard GLB / GLTF file
      modelGroup = await new Promise<THREE.Group>((resolve, reject) => {
        this.gltfLoader.load(
          fileUrl,
          (gltf) => {
            const root = gltf.scene;
            resolve(root);
          },
          undefined,
          (err) => reject(err)
        );
      });

      // Gather meshes
      this.primaryMeshes = [];
      modelGroup.traverse((child) => {
        if ((child as THREE.Mesh).isMesh) {
          const mesh = child as THREE.Mesh;
          mesh.castShadow = true;
          mesh.receiveShadow = true;
          this.primaryMeshes.push(mesh);
        }
      });
      metadata = calculateModelMetadata(modelGroup);
    }

    // Center and ground the model
    this.normalizeModel(modelGroup);

    this.currentModelGroup = modelGroup;
    this.scene.add(modelGroup);

    if (this.onModelLoaded) {
      this.onModelLoaded(metadata);
    }

    return metadata;
  }

  /**
   * Center and scale model appropriately, placing base flush on ground Y=0
   */
  private normalizeModel(modelGroup: THREE.Group) {
    const box = new THREE.Box3().setFromObject(modelGroup);
    const size = new THREE.Vector3();
    box.getSize(size);
    const center = new THREE.Vector3();
    box.getCenter(center);

    // Calculate maximum dimension
    const maxDim = Math.max(size.x, size.y, size.z);
    const targetDim = 1.6;
    let scale = 1.0;
    if (maxDim > 0.001) {
      scale = targetDim / maxDim;
      modelGroup.scale.set(scale, scale, scale);
    }

    // Recompute box after scale
    box.setFromObject(modelGroup);
    box.getCenter(center);

    // Offset so bottom sits at ground (Y = 0) and centered at X=0, Z=0
    modelGroup.position.x = -center.x;
    modelGroup.position.y = -box.min.y;
    modelGroup.position.z = -center.z;

    // Adjust shadow size based on bounding box
    const shadowSize = Math.max(size.x * scale, size.z * scale) * 1.5;
    this.contactShadow.scale.set(shadowSize, shadowSize, 1);
    this.contactShadow.position.y = 0.002;

    // Reset controls target to center of model
    this.controls.target.set(0, (size.y * scale) / 2, 0);
  }

  /**
   * Apply entire viewer configuration
   */
  public applyConfig(config: ViewerConfig) {
    this.setBackgroundColor(config.backgroundColor);
    this.setWireframe(config.wireframe);
    this.setAutoRotate(config.autoRotate, config.autoRotateSpeed);

    this.lightingManager.applySettings({
      backgroundColor: config.backgroundColor,
      environmentPreset: config.environmentPreset,
      environmentIntensity: config.environmentIntensity,
      environmentBlur: config.environmentBlur,
      ambientLightIntensity: config.ambientLightIntensity,
      directionalLightIntensity: config.directionalLightIntensity,
      directionalLightColor: config.directionalLightColor,
      exposure: 1.1,
    });

    this.applyMaterialSettings(config.materialSettings);
    this.hotspotManager.setAnnotations(config.annotations);

    if (config.cameraPosition && config.cameraTarget) {
      this.transitionCameraTo(
        new THREE.Vector3(config.cameraPosition.x, config.cameraPosition.y, config.cameraPosition.z),
        new THREE.Vector3(config.cameraTarget.x, config.cameraTarget.y, config.cameraTarget.z)
      );
    }
  }

  /**
   * Background color picker
   */
  public setBackgroundColor(hexColor: string) {
    this.scene.background = new THREE.Color(hexColor);
  }

  /**
   * Wireframe mode toggle
   */
  public setWireframe(enabled: boolean) {
    if (!this.currentModelGroup) return;

    this.currentModelGroup.traverse((child) => {
      if ((child as THREE.Mesh).isMesh) {
        const mesh = child as THREE.Mesh;
        if (Array.isArray(mesh.material)) {
          mesh.material.forEach((m) => {
            (m as THREE.MeshStandardMaterial).wireframe = enabled;
          });
        } else if (mesh.material) {
          (mesh.material as THREE.MeshStandardMaterial).wireframe = enabled;
        }
      }
    });
  }

  /**
   * Auto-rotate toggle and speed
   */
  public setAutoRotate(enabled: boolean, speed: number = 1.0) {
    this.controls.autoRotate = enabled;
    this.controls.autoRotateSpeed = speed * 2;
  }

  /**
   * Material and texture customization
   */
  public applyMaterialSettings(settings: MaterialSettings) {
    if (!this.currentModelGroup) return;

    const texture = getProceduralTexture(settings.texturePreset, this.renderer.capabilities.getMaxAnisotropy());

    // Apply to primary meshes
    const meshesToUpdate = this.primaryMeshes.length > 0 ? this.primaryMeshes : [];

    meshesToUpdate.forEach((mesh) => {
      const mat = mesh.material as THREE.MeshStandardMaterial;
      if (mat) {
        mat.color.set(settings.color);
        mat.roughness = settings.roughness;
        mat.metalness = settings.metalness;
        if ((mat as THREE.MeshPhysicalMaterial).clearcoat !== undefined) {
          (mat as THREE.MeshPhysicalMaterial).clearcoat = settings.clearcoat;
        }
        mat.map = texture;
        mat.needsUpdate = true;
      }
    });
  }

  /**
   * Raycast from mouse screen coordinates to pick 3D model surface point
   */
  public raycastSurface(clientX: number, clientY: number): {
    point: THREE.Vector3;
    normal: THREE.Vector3;
  } | null {
    if (!this.currentModelGroup) return null;

    const rect = this.container.getBoundingClientRect();
    this.mouse.x = ((clientX - rect.left) / rect.width) * 2 - 1;
    this.mouse.y = -((clientY - rect.top) / rect.height) * 2 + 1;

    this.raycaster.setFromCamera(this.mouse, this.camera);
    const intersects = this.raycaster.intersectObjects(this.currentModelGroup.children, true);

    if (intersects.length > 0) {
      const hit = intersects[0];
      return {
        point: hit.point,
        normal: hit.face ? hit.face.normal.clone() : new THREE.Vector3(0, 1, 0),
      };
    }
    return null;
  }

  /**
   * Smooth camera transition to focus on a hotspot or view preset
   */
  public transitionCameraTo(position: THREE.Vector3, target: THREE.Vector3) {
    this.targetCamPos.copy(position);
    this.targetCamLookAt.copy(target);
    this.isTransitioningCamera = true;
  }

  /**
   * Focus camera onto specific annotation
   */
  public focusAnnotation(ann: Annotation) {
    const annPos = new THREE.Vector3(ann.position.x, ann.position.y, ann.position.z);
    const offset = ann.normal
      ? new THREE.Vector3(ann.normal.x, ann.normal.y, ann.normal.z).multiplyScalar(0.7)
      : new THREE.Vector3(0.5, 0.4, 0.6);

    const targetPos = annPos.clone().add(offset);
    this.transitionCameraTo(targetPos, annPos);
  }

  /**
   * Reset camera to default diagonal framing
   */
  public resetCamera() {
    this.transitionCameraTo(new THREE.Vector3(1.8, 1.4, 2.4), new THREE.Vector3(0, 0.4, 0));
  }

  /**
   * Camera view presets (Front, Top, Side, Isometric)
   */
  public setCameraView(view: 'front' | 'top' | 'side' | 'iso') {
    const target = this.controls.target.clone();
    switch (view) {
      case 'front':
        this.transitionCameraTo(new THREE.Vector3(target.x, target.y + 0.1, target.z + 2.5), target);
        break;
      case 'top':
        this.transitionCameraTo(new THREE.Vector3(target.x, target.y + 2.8, target.z + 0.01), target);
        break;
      case 'side':
        this.transitionCameraTo(new THREE.Vector3(target.x + 2.5, target.y + 0.1, target.z), target);
        break;
      case 'iso':
      default:
        this.transitionCameraTo(new THREE.Vector3(target.x + 1.8, target.y + 1.2, target.z + 2.2), target);
        break;
    }
  }

  /**
   * High-res screenshot capture
   */
  public captureSnapshot(): string {
    // Hide hotspots momentarily for a clean render
    const wasVisible = this.hotspotManager.hotspotGroup.visible;
    this.hotspotManager.setVisibility(false);

    this.renderer.render(this.scene, this.camera);
    const dataUrl = this.renderer.domElement.toDataURL('image/png');

    this.hotspotManager.setVisibility(wasVisible);
    return dataUrl;
  }

  public getCurrentConfig(title: string, modelItem: { id: string; name: string; fileUrl: string }, materialSettings: MaterialSettings, lightingSettings: LightingSettings, annotations: Annotation[], wireframe: boolean, autoRotate: boolean, autoRotateSpeed: number): ViewerConfig {
    return {
      title,
      modelId: modelItem.id,
      modelName: modelItem.name,
      modelUrl: modelItem.fileUrl,
      backgroundColor: lightingSettings.backgroundColor,
      wireframe,
      autoRotate,
      autoRotateSpeed,
      environmentPreset: lightingSettings.environmentPreset,
      environmentIntensity: lightingSettings.environmentIntensity,
      environmentBlur: lightingSettings.environmentBlur,
      ambientLightIntensity: lightingSettings.ambientLightIntensity,
      directionalLightIntensity: lightingSettings.directionalLightIntensity,
      directionalLightColor: lightingSettings.directionalLightColor,
      materialSettings,
      annotations,
      cameraPosition: {
        x: Number(this.camera.position.x.toFixed(3)),
        y: Number(this.camera.position.y.toFixed(3)),
        z: Number(this.camera.position.z.toFixed(3)),
      },
      cameraTarget: {
        x: Number(this.controls.target.x.toFixed(3)),
        y: Number(this.controls.target.y.toFixed(3)),
        z: Number(this.controls.target.z.toFixed(3)),
      },
    };
  }

  public dispose() {
    window.removeEventListener('resize', this.handleResize);
    cancelAnimationFrame(this.animationFrameId);

    this.controls.dispose();
    this.lightingManager.dispose();
    this.hotspotManager.dispose();

    if (this.currentModelGroup) {
      this.scene.remove(this.currentModelGroup);
    }

    this.renderer.dispose();
    if (this.container && this.renderer.domElement) {
      this.container.removeChild(this.renderer.domElement);
    }
  }
}
