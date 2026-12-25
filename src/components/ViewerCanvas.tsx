import React, { useEffect, useRef, useState } from 'react';
import { ViewerEngine } from '../three/ViewerEngine.ts';
import { HotspotOverlay } from './HotspotOverlay.tsx';
import {
  Annotation,
  LightingSettings,
  MaterialSettings,
  ModelItem,
  ModelMetadata,
} from '../types/viewer.ts';
import { Loader2 } from 'lucide-react';

interface ViewerCanvasProps {
  currentModel: ModelItem;
  materialSettings: MaterialSettings;
  lightingSettings: LightingSettings;
  wireframe: boolean;
  autoRotate: boolean;
  autoRotateSpeed: number;
  annotations: Annotation[];
  isAddingHotspot: boolean;
  onEngineReady: (engine: ViewerEngine) => void;
  onModelLoaded: (meta: ModelMetadata) => void;
  onAddHotspot: (point: { x: number; y: number; z: number }, normal?: { x: number; y: number; z: number }) => void;
  onFocusHotspot: (ann: Annotation) => void;
  onDeleteHotspot: (id: string) => void;
  onCancelAddHotspot: () => void;
}

export const ViewerCanvas: React.FC<ViewerCanvasProps> = ({
  currentModel,
  materialSettings,
  lightingSettings,
  wireframe,
  autoRotate,
  autoRotateSpeed,
  annotations,
  isAddingHotspot,
  onEngineReady,
  onModelLoaded,
  onAddHotspot,
  onFocusHotspot,
  onDeleteHotspot,
  onCancelAddHotspot,
}) => {
  const mountRef = useRef<HTMLDivElement>(null);
  const engineRef = useRef<ViewerEngine | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [screenPositions, setScreenPositions] = useState<
    Array<{ id: string; screenX: number; screenY: number; visible: boolean }>
  >([]);

  // 1. Initialize ViewerEngine once on mount
  useEffect(() => {
    if (!mountRef.current) return;

    const engine = new ViewerEngine(mountRef.current);
    engineRef.current = engine;

    engine.onScreenPositionsUpdate = (positions) => {
      setScreenPositions(positions);
    };

    onEngineReady(engine);

    return () => {
      engine.dispose();
      engineRef.current = null;
    };
  }, []);

  // 2. Load model whenever currentModel changes
  useEffect(() => {
    const engine = engineRef.current;
    if (!engine || !currentModel) return;

    setLoading(true);
    setLoadError(null);

    engine
      .loadModel(currentModel.fileUrl)
      .then((meta) => {
        onModelLoaded(meta);
        setLoading(false);
        // Apply current visual settings
        engine.setBackgroundColor(lightingSettings.backgroundColor);
        engine.setWireframe(wireframe);
        engine.setAutoRotate(autoRotate, autoRotateSpeed);
        engine.applyMaterialSettings(materialSettings);
        engine.lightingManager.applySettings(lightingSettings);
        engine.hotspotManager.setAnnotations(annotations);
      })
      .catch((err) => {
        console.error('Failed to load 3D model:', err);
        setLoadError(err.message || 'Error loading 3D model file');
        setLoading(false);
      });
  }, [currentModel.id, currentModel.fileUrl]);

  // 3. React to material settings changes
  useEffect(() => {
    engineRef.current?.applyMaterialSettings(materialSettings);
  }, [materialSettings]);

  // 4. React to lighting & background changes
  useEffect(() => {
    if (engineRef.current) {
      engineRef.current.setBackgroundColor(lightingSettings.backgroundColor);
      engineRef.current.lightingManager.applySettings(lightingSettings);
    }
  }, [lightingSettings]);

  // 5. React to wireframe toggle
  useEffect(() => {
    engineRef.current?.setWireframe(wireframe);
  }, [wireframe]);

  // 6. React to auto-rotate changes
  useEffect(() => {
    engineRef.current?.setAutoRotate(autoRotate, autoRotateSpeed);
  }, [autoRotate, autoRotateSpeed]);

  // 7. React to annotations changes
  useEffect(() => {
    engineRef.current?.hotspotManager.setAnnotations(annotations);
  }, [annotations]);

  // Handle click on canvas for Raycast hotspot creation
  const handleCanvasClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!isAddingHotspot || !engineRef.current) return;

    const hit = engineRef.current.raycastSurface(e.clientX, e.clientY);
    if (hit) {
      onAddHotspot(
        {
          x: Number(hit.point.x.toFixed(3)),
          y: Number(hit.point.y.toFixed(3)),
          z: Number(hit.point.z.toFixed(3)),
        },
        {
          x: Number(hit.normal.x.toFixed(3)),
          y: Number(hit.normal.y.toFixed(3)),
          z: Number(hit.normal.z.toFixed(3)),
        }
      );
    }
  };

  return (
    <div className="relative w-full h-full select-none overflow-hidden" onClick={handleCanvasClick}>
      {/* Isolated Three.js WebGL canvas container */}
      <div
        ref={mountRef}
        className={`w-full h-full cursor-grab active:cursor-grabbing ${
          isAddingHotspot ? 'cursor-crosshair' : ''
        }`}
      />

      {/* Loading Overlay */}
      {loading && (
        <div className="absolute inset-0 flex flex-col items-center justify-center bg-slate-950/70 text-white z-20 pointer-events-none">
          <div className="flex flex-col items-center gap-3 bg-slate-900/90 border border-slate-800 p-6 rounded-2xl shadow-2xl">
            <Loader2 className="w-8 h-8 text-sky-400 animate-spin" />
            <div className="text-center">
              <p className="text-sm font-semibold text-slate-200">Loading 3D Model...</p>
              <p className="text-xs text-slate-400 mt-0.5">{currentModel.name}</p>
            </div>
          </div>
        </div>
      )}

      {/* Load Error Banner */}
      {loadError && (
        <div className="absolute top-20 left-1/2 -translate-x-1/2 bg-rose-950/90 border border-rose-600/50 text-rose-200 px-6 py-3 rounded-xl shadow-2xl text-xs z-30">
          <span className="font-semibold block mb-0.5">Model Load Warning</span>
          {loadError}
        </div>
      )}

      {/* 2D/3D Hotspots overlay */}
      <HotspotOverlay
        annotations={annotations}
        screenPositions={screenPositions}
        isAddingHotspot={isAddingHotspot}
        onFocusHotspot={onFocusHotspot}
        onDeleteHotspot={onDeleteHotspot}
        onCancelAdd={onCancelAddHotspot}
      />
    </div>
  );
};
