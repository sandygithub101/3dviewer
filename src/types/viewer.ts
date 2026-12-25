export interface Annotation {
  id: string;
  title: string;
  description: string;
  position: { x: number; y: number; z: number };
  normal?: { x: number; y: number; z: number };
  cameraTarget?: { x: number; y: number; z: number };
  cameraPosition?: { x: number; y: number; z: number };
}

export type TexturePreset = 'none' | 'brushed' | 'carbon' | 'wood' | 'marble' | 'hex' | 'leather';

export type EnvironmentPreset = 'studio' | 'sunset' | 'neon' | 'neutral' | 'warehouse';

export interface MaterialSettings {
  color: string;
  roughness: number;
  metalness: number;
  clearcoat: number;
  texturePreset: TexturePreset;
}

export interface LightingSettings {
  backgroundColor: string;
  environmentPreset: EnvironmentPreset;
  environmentIntensity: number;
  environmentBlur: number;
  ambientLightIntensity: number;
  directionalLightIntensity: number;
  directionalLightColor: string;
  exposure: number;
}

export interface ModelMetadata {
  vertices: number;
  triangles: number;
  meshCount: number;
  dimensions: {
    width: number;
    height: number;
    depth: number;
  };
}

export interface ModelItem {
  id: string;
  name: string;
  originalName: string;
  fileName: string;
  fileUrl: string;
  fileSize: number;
  format: 'glb' | 'gltf';
  isPreset: boolean;
  thumbnailUrl?: string;
  metadata?: ModelMetadata;
  createdAt?: string;
}

export interface ViewerConfig {
  _id?: string;
  id?: string;
  title: string;
  modelId: string;
  modelUrl: string;
  modelName: string;
  backgroundColor: string;
  wireframe: boolean;
  autoRotate: boolean;
  autoRotateSpeed: number;
  environmentPreset: EnvironmentPreset;
  environmentIntensity: number;
  environmentBlur: number;
  ambientLightIntensity: number;
  directionalLightIntensity: number;
  directionalLightColor: string;
  materialSettings: MaterialSettings;
  annotations: Annotation[];
  cameraPosition?: { x: number; y: number; z: number };
  cameraTarget?: { x: number; y: number; z: number };
  createdAt?: string;
  updatedAt?: string;
}
