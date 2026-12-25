import { Router, Request, Response } from 'express';
import { ViewerSetting } from '../models/ViewerSetting.ts';
import { getDBStatus, readLocalData, writeLocalData } from '../db.ts';

const router = Router();

const DEFAULT_SETTINGS = [
  {
    _id: 'preset-studio-dark',
    id: 'preset-studio-dark',
    title: 'Executive Dark Studio',
    modelId: 'preset-lounge-chair',
    modelUrl: 'procedural://chair',
    modelName: 'Modern Ergonomic Lounge Chair',
    backgroundColor: '#0a0d14',
    wireframe: false,
    autoRotate: true,
    autoRotateSpeed: 0.8,
    environmentPreset: 'studio',
    environmentIntensity: 1.2,
    environmentBlur: 0.1,
    ambientLightIntensity: 0.8,
    directionalLightIntensity: 2.0,
    directionalLightColor: '#ffffff',
    materialSettings: {
      color: '#2a3b5c',
      roughness: 0.25,
      metalness: 0.35,
      clearcoat: 0.2,
      texturePreset: 'carbon',
    },
    annotations: [
      {
        id: 'hotspot-1',
        title: 'Ergonomic Lumbar Support',
        description: 'Dual-curved contour engineered for lumbar posture alignment and breathable air circulation.',
        position: { x: 0, y: 0.45, z: 0.1 },
      },
      {
        id: 'hotspot-2',
        title: 'Aviation-Grade Alloy Pivot',
        description: 'CNC machined anodized aluminum 5-point swivel base tested up to 250kg dynamic load.',
        position: { x: 0, y: -0.35, z: 0 },
      },
    ],
    cameraPosition: { x: 1.6, y: 1.2, z: 2.2 },
    cameraTarget: { x: 0, y: 0.1, z: 0 },
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    _id: 'preset-cad-wireframe',
    id: 'preset-cad-wireframe',
    title: 'CAD Engineering Wireframe',
    modelId: 'preset-cyber-drone',
    modelUrl: 'procedural://drone',
    modelName: 'AeroStrike Inspection Drone',
    backgroundColor: '#06101e',
    wireframe: true,
    autoRotate: false,
    autoRotateSpeed: 1.0,
    environmentPreset: 'neon',
    environmentIntensity: 1.5,
    environmentBlur: 0.3,
    ambientLightIntensity: 1.2,
    directionalLightIntensity: 2.5,
    directionalLightColor: '#38bdf8',
    materialSettings: {
      color: '#38bdf8',
      roughness: 0.1,
      metalness: 0.9,
      clearcoat: 0.8,
      texturePreset: 'none',
    },
    annotations: [
      {
        id: 'hotspot-drone-rotor',
        title: 'Brushless Quad Rotors',
        description: 'Ultra-low noise carbon fiber composite counter-rotating propeller system.',
        position: { x: 0.28, y: 0.12, z: 0.28 },
      },
      {
        id: 'hotspot-drone-gimbal',
        title: '3-Axis Stabilized 8K Sensor',
        description: 'LiDAR rangefinder + optical 8K HDR camera with active gyro compensation.',
        position: { x: 0, y: -0.08, z: 0.24 },
      },
    ],
    cameraPosition: { x: 1.2, y: 0.8, z: 1.6 },
    cameraTarget: { x: 0, y: 0, z: 0 },
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    _id: 'preset-warm-sunset',
    id: 'preset-warm-sunset',
    title: 'Warm Sunset Showcase',
    modelId: 'preset-smartwatch',
    modelUrl: 'procedural://watch',
    modelName: 'Apex Precision Luxury Chronograph',
    backgroundColor: '#1c130e',
    wireframe: false,
    autoRotate: true,
    autoRotateSpeed: 1.2,
    environmentPreset: 'sunset',
    environmentIntensity: 1.4,
    environmentBlur: 0.2,
    ambientLightIntensity: 0.9,
    directionalLightIntensity: 2.2,
    directionalLightColor: '#ffedd5',
    materialSettings: {
      color: '#e2a35b',
      roughness: 0.18,
      metalness: 0.92,
      clearcoat: 0.6,
      texturePreset: 'brushed',
    },
    annotations: [
      {
        id: 'hotspot-watch-crown',
        title: 'Screw-Down Ceramic Crown',
        description: 'Fluted tactile grip with laser-engraved monogram and double O-ring waterproof seal.',
        position: { x: 0.22, y: 0, z: 0 },
      },
      {
        id: 'hotspot-watch-bezel',
        title: 'Sapphire Crystal Bezel',
        description: 'Anti-reflective scratch-proof sapphire crystal with 24-hour dual-time indexing.',
        position: { x: 0, y: 0.08, z: 0 },
      },
    ],
    cameraPosition: { x: 0.8, y: 0.6, z: 1.0 },
    cameraTarget: { x: 0, y: 0, z: 0 },
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
];

// GET /api/settings - Fetch all saved configurations
router.get('/', async (_req: Request, res: Response) => {
  try {
    const { connected } = getDBStatus();

    if (connected) {
      let settings = await ViewerSetting.find().sort({ updatedAt: -1 });
      // If MongoDB is connected but empty, seed default presets
      if (!settings || settings.length === 0) {
        await ViewerSetting.insertMany(DEFAULT_SETTINGS);
        settings = await ViewerSetting.find().sort({ updatedAt: -1 });
      }
      return res.json({
        success: true,
        data: settings,
        source: 'mongodb',
      });
    }

    // Local file fallback
    let localSettings = readLocalData<any[]>('settings.json', []);
    if (!localSettings || localSettings.length === 0) {
      localSettings = DEFAULT_SETTINGS;
      writeLocalData('settings.json', localSettings);
    }

    res.json({
      success: true,
      data: localSettings,
      source: 'local_store',
    });
  } catch (err: any) {
    console.error('Error fetching viewer settings:', err);
    res.status(500).json({ success: false, error: 'Failed to fetch viewer settings' });
  }
});

// GET /api/settings/:id - Fetch single setting
router.get('/:id', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { connected } = getDBStatus();

    if (connected) {
      const setting = await ViewerSetting.findById(id);
      if (setting) return res.json({ success: true, data: setting });
    }

    const localSettings = readLocalData<any[]>('settings.json', DEFAULT_SETTINGS);
    const setting = localSettings.find((s) => s.id === id || s._id === id);

    if (!setting) {
      return res.status(404).json({ success: false, error: 'Setting configuration not found' });
    }

    res.json({ success: true, data: setting });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message || 'Failed to fetch setting' });
  }
});

// POST /api/settings - Save new viewer setting
router.post('/', async (req: Request, res: Response) => {
  try {
    const {
      title,
      modelId,
      modelUrl,
      modelName,
      backgroundColor,
      wireframe,
      autoRotate,
      autoRotateSpeed,
      environmentPreset,
      environmentIntensity,
      environmentBlur,
      ambientLightIntensity,
      directionalLightIntensity,
      directionalLightColor,
      materialSettings,
      annotations,
      cameraPosition,
      cameraTarget,
    } = req.body;

    if (!modelId || !modelUrl) {
      return res.status(400).json({
        success: false,
        error: 'Missing mandatory fields: modelId and modelUrl are required.',
      });
    }

    const newSettingData = {
      title: title?.trim() || `Config - ${new Date().toLocaleDateString()}`,
      modelId,
      modelUrl,
      modelName: modelName || 'Custom Model',
      backgroundColor: backgroundColor || '#0d1117',
      wireframe: Boolean(wireframe),
      autoRotate: Boolean(autoRotate),
      autoRotateSpeed: Number(autoRotateSpeed) || 1.0,
      environmentPreset: environmentPreset || 'studio',
      environmentIntensity: Number(environmentIntensity) ?? 1.0,
      environmentBlur: Number(environmentBlur) ?? 0.1,
      ambientLightIntensity: Number(ambientLightIntensity) ?? 0.8,
      directionalLightIntensity: Number(directionalLightIntensity) ?? 1.8,
      directionalLightColor: directionalLightColor || '#ffffff',
      materialSettings: materialSettings || {
        color: '#e2e8f0',
        roughness: 0.35,
        metalness: 0.2,
        clearcoat: 0.1,
        texturePreset: 'none',
      },
      annotations: Array.isArray(annotations) ? annotations : [],
      cameraPosition,
      cameraTarget,
    };

    const { connected } = getDBStatus();

    if (connected) {
      const created = await ViewerSetting.create(newSettingData);
      console.log(`[Settings] Saved configuration to MongoDB with ID: ${created._id}`);
      return res.status(201).json({
        success: true,
        message: 'Viewer configuration successfully saved to MongoDB',
        data: created,
      });
    }

    // Local JSON store fallback
    const id = 'setting-' + Date.now();
    const settingWithId = {
      ...newSettingData,
      _id: id,
      id,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    const localSettings = readLocalData<any[]>('settings.json', DEFAULT_SETTINGS);
    localSettings.unshift(settingWithId);
    writeLocalData('settings.json', localSettings);

    console.log(`[Settings] Saved configuration to local store with ID: ${id}`);
    res.status(201).json({
      success: true,
      message: 'Viewer configuration successfully saved',
      data: settingWithId,
    });
  } catch (err: any) {
    console.error('Error saving viewer setting:', err);
    res.status(500).json({ success: false, error: err.message || 'Failed to save viewer setting' });
  }
});

// PUT /api/settings/:id - Update existing setting
router.put('/:id', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const updateData = req.body;
    updateData.updatedAt = new Date().toISOString();

    const { connected } = getDBStatus();

    if (connected) {
      const updated = await ViewerSetting.findByIdAndUpdate(id, updateData, { new: true });
      if (updated) {
        return res.json({ success: true, message: 'Configuration updated', data: updated });
      }
    }

    const localSettings = readLocalData<any[]>('settings.json', DEFAULT_SETTINGS);
    const index = localSettings.findIndex((s) => s.id === id || s._id === id);

    if (index === -1) {
      return res.status(404).json({ success: false, error: 'Setting not found' });
    }

    localSettings[index] = { ...localSettings[index], ...updateData };
    writeLocalData('settings.json', localSettings);

    res.json({ success: true, message: 'Configuration updated', data: localSettings[index] });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message || 'Failed to update setting' });
  }
});

// DELETE /api/settings/:id - Delete a saved configuration
router.delete('/:id', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { connected } = getDBStatus();

    if (connected) {
      await ViewerSetting.findByIdAndDelete(id);
      return res.json({ success: true, message: 'Configuration deleted successfully' });
    }

    const localSettings = readLocalData<any[]>('settings.json', DEFAULT_SETTINGS);
    const filtered = localSettings.filter((s) => s.id !== id && s._id !== id);
    writeLocalData('settings.json', filtered);

    res.json({ success: true, message: 'Configuration deleted successfully' });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message || 'Failed to delete setting' });
  }
});

export default router;
