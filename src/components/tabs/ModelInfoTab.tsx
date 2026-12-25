import React from 'react';
import { ModelMetadata } from '../../types/viewer.ts';
import {
  Grid,
  RotateCw,
  Box,
  Compass,
  Layers,
  Activity,
  Maximize2,
} from 'lucide-react';

interface ModelInfoTabProps {
  wireframe: boolean;
  onToggleWireframe: (val: boolean) => void;
  autoRotate: boolean;
  onToggleAutoRotate: (val: boolean) => void;
  autoRotateSpeed: number;
  onChangeAutoRotateSpeed: (val: number) => void;
  metadata?: ModelMetadata;
  onSetCameraView: (view: 'iso' | 'front' | 'top' | 'side') => void;
  onResetCamera: () => void;
}

export const ModelInfoTab: React.FC<ModelInfoTabProps> = ({
  wireframe,
  onToggleWireframe,
  autoRotate,
  onToggleAutoRotate,
  autoRotateSpeed,
  onChangeAutoRotateSpeed,
  metadata,
  onSetCameraView,
  onResetCamera,
}) => {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 text-slate-200">
      {/* 1. Display Modes (Wireframe & Auto-Rotate) */}
      <div className="space-y-3">
        <label className="text-xs font-semibold text-slate-300 flex items-center gap-1.5">
          <Activity className="w-3.5 h-3.5 text-sky-400" />
          Display Controls
        </label>

        {/* Wireframe Mode Toggle */}
        <div className="flex items-center justify-between p-2.5 rounded-xl bg-slate-800/80 border border-slate-700/60">
          <div className="flex items-center gap-2.5">
            <div className={`p-1.5 rounded-lg ${wireframe ? 'bg-sky-500 text-white' : 'bg-slate-700 text-slate-300'}`}>
              <Grid className="w-4 h-4" />
            </div>
            <div>
              <div className="text-xs font-medium text-slate-200">Wireframe Mode</div>
              <div className="text-[10px] text-slate-400">Inspect 3D mesh polygon topology</div>
            </div>
          </div>
          <button
            onClick={() => onToggleWireframe(!wireframe)}
            className={`w-11 h-6 flex items-center rounded-full p-1 transition-colors ${
              wireframe ? 'bg-sky-500' : 'bg-slate-700'
            }`}
          >
            <div
              className={`bg-white w-4 h-4 rounded-full shadow-md transform transition-transform ${
                wireframe ? 'translate-x-5' : 'translate-x-0'
              }`}
            />
          </button>
        </div>

        {/* Auto Rotate Toggle & Speed */}
        <div className="p-2.5 rounded-xl bg-slate-800/80 border border-slate-700/60 space-y-2">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className={`p-1.5 rounded-lg ${autoRotate ? 'bg-sky-500 text-white' : 'bg-slate-700 text-slate-300'}`}>
                <RotateCw className={`w-4 h-4 ${autoRotate ? 'animate-spin' : ''}`} />
              </div>
              <div>
                <div className="text-xs font-medium text-slate-200">Auto Turntable</div>
                <div className="text-[10px] text-slate-400">360° product showcase rotation</div>
              </div>
            </div>
            <button
              onClick={() => onToggleAutoRotate(!autoRotate)}
              className={`w-11 h-6 flex items-center rounded-full p-1 transition-colors ${
                autoRotate ? 'bg-sky-500' : 'bg-slate-700'
              }`}
            >
              <div
                className={`bg-white w-4 h-4 rounded-full shadow-md transform transition-transform ${
                  autoRotate ? 'translate-x-5' : 'translate-x-0'
                }`}
              />
            </button>
          </div>

          {autoRotate && (
            <div className="pt-1">
              <div className="flex justify-between text-[11px] text-slate-400 mb-1">
                <span>Speed Multiplier</span>
                <span className="font-mono">{autoRotateSpeed.toFixed(1)}x</span>
              </div>
              <input
                type="range"
                min="0.2"
                max="3.0"
                step="0.2"
                value={autoRotateSpeed}
                onChange={(e) => onChangeAutoRotateSpeed(parseFloat(e.target.value))}
                className="w-full accent-sky-500 h-1 bg-slate-700 rounded cursor-pointer"
              />
            </div>
          )}
        </div>
      </div>

      {/* 2. Camera View Presets */}
      <div>
        <div className="flex items-center justify-between mb-2">
          <label className="text-xs font-semibold text-slate-300 flex items-center gap-1.5">
            <Compass className="w-3.5 h-3.5 text-sky-400" />
            Camera Perspectives
          </label>
          <button
            onClick={onResetCamera}
            className="text-[11px] text-sky-400 hover:text-sky-300 font-medium"
          >
            Reset View
          </button>
        </div>

        <div className="grid grid-cols-2 gap-2">
          <button
            onClick={() => onSetCameraView('iso')}
            className="px-3 py-2 rounded-lg bg-slate-800/80 hover:bg-slate-800 text-slate-200 text-xs font-medium border border-slate-700/50 hover:border-slate-600 transition-colors flex items-center gap-2"
          >
            <Box className="w-3.5 h-3.5 text-sky-400" />
            Isometric (3/4)
          </button>
          <button
            onClick={() => onSetCameraView('front')}
            className="px-3 py-2 rounded-lg bg-slate-800/80 hover:bg-slate-800 text-slate-200 text-xs font-medium border border-slate-700/50 hover:border-slate-600 transition-colors flex items-center gap-2"
          >
            <Maximize2 className="w-3.5 h-3.5 text-emerald-400" />
            Front View
          </button>
          <button
            onClick={() => onSetCameraView('top')}
            className="px-3 py-2 rounded-lg bg-slate-800/80 hover:bg-slate-800 text-slate-200 text-xs font-medium border border-slate-700/50 hover:border-slate-600 transition-colors flex items-center gap-2"
          >
            <Layers className="w-3.5 h-3.5 text-amber-400" />
            Top-Down
          </button>
          <button
            onClick={() => onSetCameraView('side')}
            className="px-3 py-2 rounded-lg bg-slate-800/80 hover:bg-slate-800 text-slate-200 text-xs font-medium border border-slate-700/50 hover:border-slate-600 transition-colors flex items-center gap-2"
          >
            <Compass className="w-3.5 h-3.5 text-purple-400" />
            Side Elevation
          </button>
        </div>
      </div>

      {/* 3. Live Model Geometry Statistics */}
      <div>
        <label className="text-xs font-semibold text-slate-300 flex items-center gap-1.5 mb-2">
          <Box className="w-3.5 h-3.5 text-sky-400" />
          Model Specifications
        </label>
        <div className="bg-slate-800/80 border border-slate-700/60 rounded-xl p-3 space-y-2 text-xs">
          <div className="flex justify-between items-center pb-1.5 border-b border-slate-700/40">
            <span className="text-slate-400">Total Polygons (Triangles)</span>
            <span className="font-mono font-semibold text-sky-400">
              {metadata?.triangles.toLocaleString() || '—'}
            </span>
          </div>
          <div className="flex justify-between items-center pb-1.5 border-b border-slate-700/40">
            <span className="text-slate-400">Vertices Count</span>
            <span className="font-mono text-slate-200">
              {metadata?.vertices.toLocaleString() || '—'}
            </span>
          </div>
          <div className="flex justify-between items-center pb-1.5 border-b border-slate-700/40">
            <span className="text-slate-400">Sub-Meshes Count</span>
            <span className="font-mono text-slate-200">{metadata?.meshCount || 1}</span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-slate-400">Bounding Dimensions</span>
            <span className="font-mono text-[11px] text-slate-300">
              {metadata
                ? `${metadata.dimensions.width} × ${metadata.dimensions.height} × ${metadata.dimensions.depth}m`
                : '—'}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
