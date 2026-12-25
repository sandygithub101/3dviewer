import mongoose, { Schema, Document } from 'mongoose';

export interface IAnnotation {
  id: string;
  title: string;
  description: string;
  position: { x: number; y: number; z: number };
  normal?: { x: number; y: number; z: number };
  cameraTarget?: { x: number; y: number; z: number };
  cameraPosition?: { x: number; y: number; z: number };
}

export interface IViewerSetting extends Document {
  title: string;
  modelId: string;
  modelUrl: string;
  modelName: string;
  backgroundColor: string;
  wireframe: boolean;
  autoRotate: boolean;
  autoRotateSpeed: number;
  environmentPreset: string;
  environmentIntensity: number;
  environmentBlur: number;
  ambientLightIntensity: number;
  directionalLightIntensity: number;
  directionalLightColor: string;
  materialSettings: {
    color: string;
    roughness: number;
    metalness: number;
    clearcoat: number;
    texturePreset: string;
  };
  annotations: IAnnotation[];
  cameraPosition?: { x: number; y: number; z: number };
  cameraTarget?: { x: number; y: number; z: number };
  createdAt: Date;
  updatedAt: Date;
}

const AnnotationSchema = new Schema<IAnnotation>({
  id: { type: String, required: true },
  title: { type: String, required: true },
  description: { type: String, default: '' },
  position: {
    x: { type: Number, required: true },
    y: { type: Number, required: true },
    z: { type: Number, required: true },
  },
  normal: {
    x: Number,
    y: Number,
    z: Number,
  },
  cameraTarget: {
    x: Number,
    y: Number,
    z: Number,
  },
  cameraPosition: {
    x: Number,
    y: Number,
    z: Number,
  },
});

const ViewerSettingSchema = new Schema<IViewerSetting>(
  {
    title: { type: String, required: true, default: 'Default Configuration' },
    modelId: { type: String, required: true },
    modelUrl: { type: String, required: true },
    modelName: { type: String, required: true },
    backgroundColor: { type: String, default: '#0d1117' },
    wireframe: { type: Boolean, default: false },
    autoRotate: { type: Boolean, default: false },
    autoRotateSpeed: { type: Number, default: 1.0 },
    environmentPreset: { type: String, default: 'studio' },
    environmentIntensity: { type: Number, default: 1.0 },
    environmentBlur: { type: Number, default: 0.1 },
    ambientLightIntensity: { type: Number, default: 0.8 },
    directionalLightIntensity: { type: Number, default: 1.8 },
    directionalLightColor: { type: String, default: '#ffffff' },
    materialSettings: {
      color: { type: String, default: '#e2e8f0' },
      roughness: { type: Number, default: 0.35 },
      metalness: { type: Number, default: 0.2 },
      clearcoat: { type: Number, default: 0.1 },
      texturePreset: { type: String, default: 'none' },
    },
    annotations: [AnnotationSchema],
    cameraPosition: {
      x: Number,
      y: Number,
      z: Number,
    },
    cameraTarget: {
      x: Number,
      y: Number,
      z: Number,
    },
  },
  { timestamps: true }
);

export const ViewerSetting = mongoose.models.ViewerSetting || mongoose.model<IViewerSetting>('ViewerSetting', ViewerSettingSchema);
