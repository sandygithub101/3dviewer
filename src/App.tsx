/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import { ViewerCanvas } from './components/ViewerCanvas.tsx';
import { TopNav } from './components/TopNav.tsx';
import { BottomDock } from './components/BottomDock.tsx';
import { UploadModal } from './components/UploadModal.tsx';
import { AddHotspotModal } from './components/AddHotspotModal.tsx';
import { TechDocModal } from './components/TechDocModal.tsx';
import { ViewerEngine } from './three/ViewerEngine.ts';
import {
  Annotation,
  LightingSettings,
  MaterialSettings,
  ModelItem,
  ModelMetadata,
  ViewerConfig,
} from './types/viewer.ts';
import {
  fetchModels,
  fetchSavedSettings,
  saveViewerConfig,
  deleteViewerConfig,
  checkServerHealth,
} from './services/api.ts';

const DEFAULT_PRESET_MODELS: ModelItem[] = [
  {
    id: 'preset-lounge-chair',
    name: 'Modern Ergonomic Lounge Chair',
    originalName: 'lounge_chair.glb',
    fileName: 'preset-chair',
    fileUrl: 'procedural://chair',
    fileSize: 245000,
    format: 'glb',
    isPreset: true,
  },
  {
    id: 'preset-cyber-drone',
    name: 'AeroStrike Inspection Drone',
    originalName: 'cyber_drone.glb',
    fileName: 'preset-drone',
    fileUrl: 'procedural://drone',
    fileSize: 310000,
    format: 'glb',
    isPreset: true,
  },
  {
    id: 'preset-headphones',
    name: 'StudioPro ANC Wireless Headset',
    originalName: 'studio_headphones.glb',
    fileName: 'preset-headphones',
    fileUrl: 'procedural://headphones',
    fileSize: 198000,
    format: 'glb',
    isPreset: true,
  },
  {
    id: 'preset-smartwatch',
    name: 'Apex Precision Luxury Chronograph',
    originalName: 'apex_chronograph.glb',
    fileName: 'preset-watch',
    fileUrl: 'procedural://watch',
    fileSize: 450000,
    format: 'glb',
    isPreset: true,
  },
  {
    id: 'preset-ceramic-vase',
    name: 'Nordic Sculptural Ceramic Planter',
    originalName: 'nordic_vase.glb',
    fileName: 'preset-vase',
    fileUrl: 'procedural://vase',
    fileSize: 142000,
    format: 'glb',
    isPreset: true,
  },
];

export default function App() {
  const engineRef = useRef<ViewerEngine | null>(null);

  // Models State
  const [models, setModels] = useState<ModelItem[]>(DEFAULT_PRESET_MODELS);
  const [currentModel, setCurrentModel] = useState<ModelItem>(DEFAULT_PRESET_MODELS[0]);
  const [metadata, setMetadata] = useState<ModelMetadata | undefined>();

  // Visual & Material Settings
  const [materialSettings, setMaterialSettings] = useState<MaterialSettings>({
    color: '#334155',
    roughness: 0.35,
    metalness: 0.25,
    clearcoat: 0.1,
    texturePreset: 'none',
  });

  const [lightingSettings, setLightingSettings] = useState<LightingSettings>({
    backgroundColor: '#0a0d14',
    environmentPreset: 'studio',
    environmentIntensity: 1.0,
    environmentBlur: 0.1,
    ambientLightIntensity: 0.8,
    directionalLightIntensity: 1.8,
    directionalLightColor: '#ffffff',
    exposure: 1.1,
  });

  // Display Controls
  const [wireframe, setWireframe] = useState<boolean>(false);
  const [autoRotate, setAutoRotate] = useState<boolean>(false);
  const [autoRotateSpeed, setAutoRotateSpeed] = useState<number>(1.0);

  // Hotspots State
  const [annotations, setAnnotations] = useState<Annotation[]>([
    {
      id: 'hotspot-init-1',
      title: 'Ergonomic Lumbar Support',
      description: 'Dual-curved contour engineered for lumbar posture alignment and breathability.',
      position: { x: 0, y: 0.45, z: 0.1 },
    },
    {
      id: 'hotspot-init-2',
      title: 'Aviation Alloy 5-Star Swivel',
      description: 'CNC machined anodized aluminum 5-point swivel base tested to 250kg dynamic load.',
      position: { x: 0, y: -0.35, z: 0 },
    },
  ]);
  const [isAddingHotspot, setIsAddingHotspot] = useState<boolean>(false);
  const [pendingHotspotPos, setPendingHotspotPos] = useState<{ x: number; y: number; z: number } | null>(null);

  // Saved Configurations State
  const [savedConfigs, setSavedConfigs] = useState<ViewerConfig[]>([]);
  const [dbStatus, setDbStatus] = useState<{ connected: boolean; mode: string; database?: string }>({
    connected: false,
    mode: 'Checking...',
  });

  // Modals
  const [isUploadOpen, setIsUploadOpen] = useState<boolean>(false);
  const [isDocsOpen, setIsDocsOpen] = useState<boolean>(false);

  // Initialize data from backend on boot
  useEffect(() => {
    // 1. Fetch server & MongoDB health
    checkServerHealth().then((health) => {
      if (health?.database) {
        setDbStatus(health.database);
      }
    });

    // 2. Fetch available models from backend
    fetchModels().then((fetchedModels) => {
      if (fetchedModels && fetchedModels.length > 0) {
        setModels(fetchedModels);
      }
    });

    // 3. Fetch saved configurations from MongoDB
    fetchSavedSettings().then((configs) => {
      if (configs && configs.length > 0) {
        setSavedConfigs(configs);
      }
    });
  }, []);

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;

      if (e.key === 'w' || e.key === 'W') {
        setWireframe((prev) => !prev);
      } else if (e.key === 'r' || e.key === 'R') {
        engineRef.current?.resetCamera();
      } else if (e.key === 'Escape') {
        setIsAddingHotspot(false);
        setPendingHotspotPos(null);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Engine Ready Handler
  const handleEngineReady = (engine: ViewerEngine) => {
    engineRef.current = engine;
  };

  // Model Loaded Callback
  const handleModelLoaded = (meta: ModelMetadata) => {
    setMetadata(meta);
  };

  // Model Selection
  const handleSelectModel = (model: ModelItem) => {
    setCurrentModel(model);
  };

  // Camera Actions
  const handleSetCameraView = (view: 'iso' | 'front' | 'top' | 'side') => {
    engineRef.current?.setCameraView(view);
  };

  const handleResetCamera = () => {
    engineRef.current?.resetCamera();
  };

  // Snapshot / Screenshot Download
  const handleCaptureSnapshot = () => {
    if (!engineRef.current) return;
    const dataUrl = engineRef.current.captureSnapshot();
    const link = document.createElement('a');
    link.download = `${currentModel.name.toLowerCase().replace(/\s+/g, '_')}_render.png`;
    link.href = dataUrl;
    link.click();
  };

  // Hotspot Handlers
  const handleStartAddHotspot = () => {
    setIsAddingHotspot(true);
  };

  const handleCancelAddHotspot = () => {
    setIsAddingHotspot(false);
    setPendingHotspotPos(null);
  };

  const handleAddHotspotClick = (point: { x: number; y: number; z: number }) => {
    setPendingHotspotPos(point);
    setIsAddingHotspot(false);
  };

  const handleSaveNewHotspot = (title: string, description: string) => {
    if (!pendingHotspotPos) return;

    const newHotspot: Annotation = {
      id: 'hotspot-' + Date.now(),
      title,
      description,
      position: pendingHotspotPos,
    };

    setAnnotations((prev) => [...prev, newHotspot]);
    setPendingHotspotPos(null);
  };

  const handleFocusHotspot = (ann: Annotation) => {
    engineRef.current?.focusAnnotation(ann);
  };

  const handleDeleteHotspot = (id: string) => {
    setAnnotations((prev) => prev.filter((a) => a.id !== id));
  };

  // Configuration Presets (MongoDB CRUD)
  const handleSaveCurrentConfig = async (title: string) => {
    if (!engineRef.current) return;

    const fullConfig = engineRef.current.getCurrentConfig(
      title,
      currentModel,
      materialSettings,
      lightingSettings,
      annotations,
      wireframe,
      autoRotate,
      autoRotateSpeed
    );

    try {
      const saved = await saveViewerConfig(fullConfig);
      setSavedConfigs((prev) => [saved, ...prev]);
    } catch (err) {
      console.error('Failed to save config to MongoDB:', err);
    }
  };

  const handleLoadConfig = (config: ViewerConfig) => {
    // 1. Check if model exists in models list
    const foundModel = models.find((m) => m.id === config.modelId || m.fileUrl === config.modelUrl);
    if (foundModel) {
      setCurrentModel(foundModel);
    } else {
      // Create ad-hoc model item
      const customModel: ModelItem = {
        id: config.modelId,
        name: config.modelName,
        originalName: `${config.modelName}.glb`,
        fileName: config.modelId,
        fileUrl: config.modelUrl,
        fileSize: 100000,
        format: 'glb',
        isPreset: false,
      };
      setModels((prev) => [customModel, ...prev]);
      setCurrentModel(customModel);
    }

    // 2. Apply settings
    setLightingSettings({
      backgroundColor: config.backgroundColor,
      environmentPreset: config.environmentPreset,
      environmentIntensity: config.environmentIntensity,
      environmentBlur: config.environmentBlur ?? 0.1,
      ambientLightIntensity: config.ambientLightIntensity,
      directionalLightIntensity: config.directionalLightIntensity,
      directionalLightColor: config.directionalLightColor,
      exposure: 1.1,
    });

    setMaterialSettings(config.materialSettings);
    setWireframe(config.wireframe);
    setAutoRotate(config.autoRotate);
    setAutoRotateSpeed(config.autoRotateSpeed ?? 1.0);
    setAnnotations(config.annotations || []);

    // 3. Engine update
    if (engineRef.current) {
      engineRef.current.applyConfig(config);
    }
  };

  const handleDeleteConfig = async (id: string) => {
    try {
      await deleteViewerConfig(id);
      setSavedConfigs((prev) => prev.filter((c) => c._id !== id && c.id !== id));
    } catch (err) {
      console.error('Failed to delete config:', err);
    }
  };

  // Uploaded Model Handlers
  const handleModelUploaded = (newModel: ModelItem) => {
    setModels((prev) => [newModel, ...prev]);
  };

  const handleModelDeleted = (id: string) => {
    setModels((prev) => prev.filter((m) => m.id !== id));
    if (currentModel.id === id) {
      setCurrentModel(DEFAULT_PRESET_MODELS[0]);
    }
  };

  return (
    <div className="relative w-screen h-screen overflow-hidden bg-slate-950 font-sans select-none">
      {/* Top Navigation Floating Bar */}
      <TopNav
        models={models}
        currentModel={currentModel}
        onSelectModel={handleSelectModel}
        onOpenUpload={() => setIsUploadOpen(true)}
        onCaptureSnapshot={handleCaptureSnapshot}
        onOpenDocs={() => setIsDocsOpen(true)}
        dbStatus={dbStatus}
      />

      {/* Main 3D Viewport (100% Unobstructed Center) */}
      <main className="w-full h-full">
        <ViewerCanvas
          currentModel={currentModel}
          materialSettings={materialSettings}
          lightingSettings={lightingSettings}
          wireframe={wireframe}
          autoRotate={autoRotate}
          autoRotateSpeed={autoRotateSpeed}
          annotations={annotations}
          isAddingHotspot={isAddingHotspot}
          onEngineReady={handleEngineReady}
          onModelLoaded={handleModelLoaded}
          onAddHotspot={handleAddHotspotClick}
          onFocusHotspot={handleFocusHotspot}
          onDeleteHotspot={handleDeleteHotspot}
          onCancelAddHotspot={handleCancelAddHotspot}
        />
      </main>

      {/* Ergonomic Collapsible Bottom Control Dock */}
      <BottomDock
        materialSettings={materialSettings}
        onChangeMaterial={setMaterialSettings}
        lightingSettings={lightingSettings}
        onChangeLighting={setLightingSettings}
        wireframe={wireframe}
        onToggleWireframe={setWireframe}
        autoRotate={autoRotate}
        onToggleAutoRotate={setAutoRotate}
        autoRotateSpeed={autoRotateSpeed}
        onChangeAutoRotateSpeed={setAutoRotateSpeed}
        metadata={metadata}
        onSetCameraView={handleSetCameraView}
        onResetCamera={handleResetCamera}
        annotations={annotations}
        isAddingHotspot={isAddingHotspot}
        onStartAddHotspot={handleStartAddHotspot}
        onCancelAddHotspot={handleCancelAddHotspot}
        onFocusHotspot={handleFocusHotspot}
        onDeleteHotspot={handleDeleteHotspot}
        savedConfigs={savedConfigs}
        onLoadConfig={handleLoadConfig}
        onSaveCurrentConfig={handleSaveCurrentConfig}
        onDeleteConfig={handleDeleteConfig}
        dbStatus={dbStatus}
      />

      {/* Model Upload Modal */}
      <UploadModal
        isOpen={isUploadOpen}
        onClose={() => setIsUploadOpen(false)}
        models={models}
        onSelectModel={handleSelectModel}
        onModelUploaded={handleModelUploaded}
        onModelDeleted={handleModelDeleted}
      />

      {/* Add Hotspot Annotation Modal */}
      <AddHotspotModal
        isOpen={Boolean(pendingHotspotPos)}
        position={pendingHotspotPos}
        onSave={handleSaveNewHotspot}
        onCancel={() => setPendingHotspotPos(null)}
      />

      {/* Technical Documentation Modal */}
      <TechDocModal isOpen={isDocsOpen} onClose={() => setIsDocsOpen(false)} />
    </div>
  );
}
