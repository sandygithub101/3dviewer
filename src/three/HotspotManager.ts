import * as THREE from 'three';
import { Annotation } from '../types/viewer.ts';

export class HotspotManager {
  private scene: THREE.Scene;
  private camera: THREE.Camera;
  private container: HTMLElement;
  public hotspotGroup: THREE.Group;
  private markers = new Map<string, THREE.Group>();

  constructor(scene: THREE.Scene, camera: THREE.Camera, container: HTMLElement) {
    this.scene = scene;
    this.camera = camera;
    this.container = container;
    this.hotspotGroup = new THREE.Group();
    this.hotspotGroup.name = 'HotspotGroup';
    this.scene.add(this.hotspotGroup);
  }

  public setAnnotations(annotations: Annotation[]) {
    // Clear old markers
    this.markers.forEach((marker) => {
      this.hotspotGroup.remove(marker);
      marker.traverse((child) => {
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
    });
    this.markers.clear();

    annotations.forEach((ann, index) => {
      this.addMarker(ann, index + 1);
    });
  }

  private addMarker(ann: Annotation, index: number) {
    const markerGroup = new THREE.Group();
    markerGroup.name = `Hotspot_${ann.id}`;
    markerGroup.position.set(ann.position.x, ann.position.y, ann.position.z);
    markerGroup.userData = { annotationId: ann.id, index };

    // Inner bright sphere
    const sphereGeom = new THREE.SphereGeometry(0.024, 16, 16);
    const sphereMat = new THREE.MeshBasicMaterial({
      color: 0x38bdf8,
      depthTest: false,
      transparent: true,
      opacity: 0.95,
    });
    const sphere = new THREE.Mesh(sphereGeom, sphereMat);
    sphere.renderOrder = 999;
    markerGroup.add(sphere);

    // Outer subtle ring
    const ringGeom = new THREE.RingGeometry(0.035, 0.045, 32);
    const ringMat = new THREE.MeshBasicMaterial({
      color: 0xffffff,
      side: THREE.DoubleSide,
      depthTest: false,
      transparent: true,
      opacity: 0.7,
    });
    const ring = new THREE.Mesh(ringGeom, ringMat);
    ring.renderOrder = 999;
    markerGroup.add(ring);

    this.hotspotGroup.add(markerGroup);
    this.markers.set(ann.id, markerGroup);
  }

  public getScreenPositions(annotations: Annotation[]): Array<{
    id: string;
    screenX: number;
    screenY: number;
    visible: boolean;
  }> {
    const rect = this.container.getBoundingClientRect();
    const widthHalf = rect.width / 2;
    const heightHalf = rect.height / 2;

    const result: Array<{ id: string; screenX: number; screenY: number; visible: boolean }> = [];
    const tempVec = new THREE.Vector3();

    annotations.forEach((ann) => {
      tempVec.set(ann.position.x, ann.position.y, ann.position.z);
      tempVec.project(this.camera);

      // Check if behind camera
      const isBehind = tempVec.z > 1;

      const screenX = tempVec.x * widthHalf + widthHalf;
      const screenY = -(tempVec.y * heightHalf) + heightHalf;

      result.push({
        id: ann.id,
        screenX,
        screenY,
        visible: !isBehind && screenX >= 0 && screenX <= rect.width && screenY >= 0 && screenY <= rect.height,
      });
    });

    return result;
  }

  public updateFacing(cameraPosition: THREE.Vector3) {
    this.markers.forEach((marker) => {
      marker.lookAt(cameraPosition);
    });
  }

  public setVisibility(visible: boolean) {
    this.hotspotGroup.visible = visible;
  }

  public dispose() {
    this.scene.remove(this.hotspotGroup);
    this.markers.clear();
  }
}
