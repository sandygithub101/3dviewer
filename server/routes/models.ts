import { Router, Request, Response } from 'express';
import multer from 'multer';
import path from 'path';
import fs from 'fs';
import { ModelAsset } from '../models/ModelAsset.ts';
import { getDBStatus, readLocalData, writeLocalData } from '../db.ts';

const router = Router();

// Ensure upload directory exists
const UPLOAD_DIR = path.resolve(process.cwd(), 'uploads');
if (!fs.existsSync(UPLOAD_DIR)) {
  fs.mkdirSync(UPLOAD_DIR, { recursive: true });
}

// Multer storage configuration
const storage = multer.diskStorage({
  destination: (_req, _file, cb) => {
    cb(null, UPLOAD_DIR);
  },
  filename: (_req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
    const sanitizedName = file.originalname.replace(/[^a-zA-Z0-9.-]/g, '_');
    cb(null, `${uniqueSuffix}-${sanitizedName}`);
  },
});

const fileFilter = (_req: Request, file: Express.Multer.File, cb: multer.FileFilterCallback) => {
  const ext = path.extname(file.originalname).toLowerCase();
  if (ext === '.glb' || ext === '.gltf') {
    cb(null, true);
  } else {
    cb(new Error('Invalid file format. Only .glb and .gltf 3D files are supported.'));
  }
};

const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: 60 * 1024 * 1024, // 60MB limit
  },
});

// Built-in high-fidelity procedural / preset models
export const DEFAULT_PRESET_MODELS = [
  {
    id: 'preset-lounge-chair',
    name: 'Modern Ergonomic Lounge Chair',
    originalName: 'lounge_chair.glb',
    fileName: 'preset-chair',
    fileUrl: 'procedural://chair',
    fileSize: 245000,
    format: 'glb' as const,
    isPreset: true,
    thumbnailUrl: '',
    metadata: {
      vertices: 3840,
      triangles: 7200,
      meshCount: 6,
      dimensions: { width: 0.85, height: 0.95, depth: 0.82 },
    },
  },
  {
    id: 'preset-cyber-drone',
    name: 'AeroStrike Inspection Drone',
    originalName: 'cyber_drone.glb',
    fileName: 'preset-drone',
    fileUrl: 'procedural://drone',
    fileSize: 310000,
    format: 'glb' as const,
    isPreset: true,
    thumbnailUrl: '',
    metadata: {
      vertices: 5120,
      triangles: 9840,
      meshCount: 8,
      dimensions: { width: 0.65, height: 0.28, depth: 0.65 },
    },
  },
  {
    id: 'preset-headphones',
    name: 'StudioPro ANC Wireless Headset',
    originalName: 'studio_headphones.glb',
    fileName: 'preset-headphones',
    fileUrl: 'procedural://headphones',
    fileSize: 198000,
    format: 'glb' as const,
    isPreset: true,
    thumbnailUrl: '',
    metadata: {
      vertices: 4200,
      triangles: 8100,
      meshCount: 7,
      dimensions: { width: 0.22, height: 0.24, depth: 0.12 },
    },
  },
  {
    id: 'preset-smartwatch',
    name: 'Apex Precision Luxury Chronograph',
    originalName: 'apex_chronograph.glb',
    fileName: 'preset-watch',
    fileUrl: 'procedural://watch',
    fileSize: 450000,
    format: 'glb' as const,
    isPreset: true,
    thumbnailUrl: '',
    metadata: {
      vertices: 6420,
      triangles: 11200,
      meshCount: 11,
      dimensions: { width: 0.14, height: 0.05, depth: 0.22 },
    },
  },
  {
    id: 'preset-ceramic-vase',
    name: 'Nordic Sculptural Ceramic Planter',
    originalName: 'nordic_vase.glb',
    fileName: 'preset-vase',
    fileUrl: 'procedural://vase',
    fileSize: 142000,
    format: 'glb' as const,
    isPreset: true,
    thumbnailUrl: '',
    metadata: {
      vertices: 2160,
      triangles: 4320,
      meshCount: 3,
      dimensions: { width: 0.35, height: 0.6, depth: 0.35 },
    },
  },
];

// GET /api/models - List all models
router.get('/', async (_req: Request, res: Response) => {
  try {
    const { connected } = getDBStatus();
    let uploadedModels: any[] = [];

    if (connected) {
      uploadedModels = await ModelAsset.find({ isPreset: false }).sort({ createdAt: -1 });
    } else {
      uploadedModels = readLocalData<any[]>('models.json', []);
    }

    res.json({
      success: true,
      data: [...DEFAULT_PRESET_MODELS, ...uploadedModels],
      total: DEFAULT_PRESET_MODELS.length + uploadedModels.length,
    });
  } catch (err: any) {
    console.error('Error fetching models:', err);
    res.status(500).json({ success: false, error: 'Failed to retrieve models' });
  }
});

// POST /api/models/upload - Upload GLB/GLTF model
router.post('/upload', upload.single('model'), async (req: Request, res: Response) => {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, error: 'No 3D model file provided. Please upload a .glb or .gltf file.' });
    }

    const file = req.file;
    const format = path.extname(file.originalname).toLowerCase().replace('.', '') as 'glb' | 'gltf';
    const id = 'model-' + Date.now();
    const fileUrl = `/uploads/${file.filename}`;
    const cleanName = path.basename(file.originalname, path.extname(file.originalname))
      .replace(/[-_]/g, ' ')
      .replace(/\b\w/g, (c) => c.toUpperCase());

    const modelRecord = {
      id,
      name: cleanName,
      originalName: file.originalname,
      fileName: file.filename,
      fileUrl,
      fileSize: file.size,
      format,
      isPreset: false,
      createdAt: new Date().toISOString(),
    };

    const { connected } = getDBStatus();
    if (connected) {
      await ModelAsset.create(modelRecord);
    } else {
      const localModels = readLocalData<any[]>('models.json', []);
      localModels.unshift(modelRecord);
      writeLocalData('models.json', localModels);
    }

    console.log(`[Upload] Successfully stored 3D model: ${file.originalname} -> ${fileUrl}`);

    res.status(201).json({
      success: true,
      message: '3D Model uploaded successfully',
      data: modelRecord,
    });
  } catch (err: any) {
    console.error('Error uploading 3D model:', err);
    res.status(500).json({ success: false, error: err.message || 'Model upload failed' });
  }
});

// DELETE /api/models/:id - Delete an uploaded model
router.delete('/:id', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { connected } = getDBStatus();

    let targetModel: any = null;

    if (connected) {
      targetModel = await ModelAsset.findOne({ id });
      if (targetModel) {
        await ModelAsset.deleteOne({ id });
      }
    } else {
      const localModels = readLocalData<any[]>('models.json', []);
      const index = localModels.findIndex((m) => m.id === id);
      if (index !== -1) {
        targetModel = localModels[index];
        localModels.splice(index, 1);
        writeLocalData('models.json', localModels);
      }
    }

    if (targetModel && targetModel.fileName) {
      const filePath = path.join(UPLOAD_DIR, targetModel.fileName);
      if (fs.existsSync(filePath)) {
        fs.unlinkSync(filePath);
      }
    }

    res.json({ success: true, message: 'Model deleted successfully' });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message || 'Failed to delete model' });
  }
});

export default router;
