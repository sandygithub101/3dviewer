import mongoose, { Schema, Document } from 'mongoose';

export interface IModelAsset extends Document {
  id: string;
  name: string;
  originalName: string;
  fileName: string;
  fileUrl: string;
  fileSize: number;
  format: 'glb' | 'gltf';
  isPreset: boolean;
  thumbnailUrl?: string;
  metadata?: {
    vertices?: number;
    triangles?: number;
    meshCount?: number;
    dimensions?: { width: number; height: number; depth: number };
  };
  createdAt: Date;
}

const ModelAssetSchema = new Schema<IModelAsset>(
  {
    id: { type: String, required: true, unique: true },
    name: { type: String, required: true },
    originalName: { type: String, required: true },
    fileName: { type: String, required: true },
    fileUrl: { type: String, required: true },
    fileSize: { type: Number, required: true },
    format: { type: String, enum: ['glb', 'gltf'], required: true },
    isPreset: { type: Boolean, default: false },
    thumbnailUrl: { type: String },
    metadata: {
      vertices: Number,
      triangles: Number,
      meshCount: Number,
      dimensions: {
        width: Number,
        height: Number,
        depth: Number,
      },
    },
  },
  { timestamps: true }
);

export const ModelAsset = mongoose.models.ModelAsset || mongoose.model<IModelAsset>('ModelAsset', ModelAssetSchema);
