import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { EnvironmentPreset, LightingSettings } from '../types/viewer.ts';

export class LightingManager {
  public ambientLight: THREE.AmbientLight;
  public directionalLight: THREE.DirectionalLight;
  public fillLight: THREE.DirectionalLight;
  public hemisphereLight: THREE.HemisphereLight;
  public lightGroup: THREE.Group;

  private pmremGenerator: THREE.PMREMGenerator;
  private envMapCache = new Map<string, THREE.Texture>();
  private scene: THREE.Scene;
  private renderer: THREE.WebGLRenderer;

  constructor(scene: THREE.Scene, renderer: THREE.WebGLRenderer) {
    this.scene = scene;
    this.renderer = renderer;
    this.lightGroup = new THREE.Group();
    this.lightGroup.name = 'LightingGroup';

    // 1. Ambient Light
    this.ambientLight = new THREE.AmbientLight(0xffffff, 0.8);
    this.lightGroup.add(this.ambientLight);

    // 2. Main Key Directional Light (Warm, casts soft shadow)
    this.directionalLight = new THREE.DirectionalLight(0xfffaf0, 1.8);
    this.directionalLight.position.set(4, 7, 5);
    this.directionalLight.castShadow = true;
    this.directionalLight.shadow.mapSize.width = 2048;
    this.directionalLight.shadow.mapSize.height = 2048;
    this.directionalLight.shadow.camera.near = 0.5;
    this.directionalLight.shadow.camera.far = 25;
    const d = 4;
    this.directionalLight.shadow.camera.left = -d;
    this.directionalLight.shadow.camera.right = d;
    this.directionalLight.shadow.camera.top = d;
    this.directionalLight.shadow.camera.bottom = -d;
    this.directionalLight.shadow.bias = -0.0005;
    this.directionalLight.shadow.normalBias = 0.02;
    this.lightGroup.add(this.directionalLight);

    // 3. Cool Secondary Fill Light
    this.fillLight = new THREE.DirectionalLight(0x90b0e0, 0.6);
    this.fillLight.position.set(-5, 3, -4);
    this.lightGroup.add(this.fillLight);

    // 4. Subtle Hemisphere Light (Sky cool, ground warm)
    this.hemisphereLight = new THREE.HemisphereLight(0xe0f2fe, 0x1e293b, 0.5);
    this.lightGroup.add(this.hemisphereLight);

    this.scene.add(this.lightGroup);

    // PMREM Generator for environment reflection
    this.pmremGenerator = new THREE.PMREMGenerator(renderer);
    this.pmremGenerator.compileEquirectangularShader();

    // Initialize default environment
    this.setupEnvironment('studio', 1.0);
  }

  public applySettings(settings: LightingSettings) {
    this.ambientLight.intensity = settings.ambientLightIntensity;
    this.directionalLight.intensity = settings.directionalLightIntensity;
    this.directionalLight.color.set(settings.directionalLightColor);

    this.renderer.toneMappingExposure = settings.exposure ?? 1.1;

    this.setupEnvironment(settings.environmentPreset, settings.environmentIntensity);
  }

  public setupEnvironment(preset: EnvironmentPreset, intensity: number = 1.0) {
    if (this.envMapCache.has(preset)) {
      const texture = this.envMapCache.get(preset)!;
      this.scene.environment = texture;
      this.scene.environmentIntensity = intensity;
      return;
    }

    // Generate procedural environment using RoomEnvironment and customized color palettes
    const roomScene = new RoomEnvironment();
    
    // Tint the room lights based on environment preset
    if (preset === 'sunset') {
      roomScene.traverse((obj) => {
        if ((obj as THREE.Light).isLight) {
          (obj as THREE.Light).color.setHex(0xff9944);
        }
      });
    } else if (preset === 'neon') {
      let idx = 0;
      roomScene.traverse((obj) => {
        if ((obj as THREE.Light).isLight) {
          (obj as THREE.Light).color.setHex(idx % 2 === 0 ? 0x06b6d4 : 0xec4899);
          idx++;
        }
      });
    } else if (preset === 'warehouse') {
      roomScene.traverse((obj) => {
        if ((obj as THREE.Light).isLight) {
          (obj as THREE.Light).color.setHex(0xd1d5db);
        }
      });
    }

    const envMap = this.pmremGenerator.fromScene(roomScene, 0.04).texture;
    roomScene.dispose();

    this.envMapCache.set(preset, envMap);
    this.scene.environment = envMap;
    this.scene.environmentIntensity = intensity;
  }

  public dispose() {
    this.envMapCache.forEach((tex) => tex.dispose());
    this.envMapCache.clear();
    this.pmremGenerator.dispose();
  }
}
