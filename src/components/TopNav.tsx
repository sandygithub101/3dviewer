import React, { useState } from 'react';
import { ModelItem } from '../types/viewer.ts';
import {
  Box,
  Upload,
  Camera,
  FileText,
  ChevronDown,
  Database,
  ExternalLink,
  Sparkles,
} from 'lucide-react';

interface TopNavProps {
  models: ModelItem[];
  currentModel: ModelItem;
  onSelectModel: (model: ModelItem) => void;
  onOpenUpload: () => void;
  onCaptureSnapshot: () => void;
  onOpenDocs: () => void;
  dbStatus?: { connected: boolean; mode: string; database?: string };
}

export const TopNav: React.FC<TopNavProps> = ({
  models,
  currentModel,
  onSelectModel,
  onOpenUpload,
  onCaptureSnapshot,
  onOpenDocs,
  dbStatus,
}) => {
  const [modelDropdownOpen, setModelDropdownOpen] = useState(false);

  return (
    <header className="absolute top-4 left-4 right-4 z-30 pointer-events-none flex items-center justify-between gap-3">
      {/* Left: Brand & Reference Badge */}
      <div className="flex items-center gap-3 pointer-events-auto">
        <div className="flex items-center gap-2.5 px-3.5 py-2 rounded-2xl bg-slate-900/90 border border-slate-700/80 shadow-2xl">
          <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-sky-600 to-indigo-500 flex items-center justify-center text-white shadow-md">
            <Box className="w-4 h-4" />
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <span className="font-extrabold text-sm tracking-tight text-white">STUDIO 3D</span>
              <span className="text-[10px] uppercase font-bold tracking-wider px-1.5 py-0.2 bg-sky-500/20 text-sky-400 border border-sky-500/30 rounded">
                MERN
              </span>
            </div>
            <div className="text-[10px] text-slate-400">PBR Product Visualizer</div>
          </div>
        </div>

        {/* Database Status Badge */}
        <div className="hidden lg:flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-900/90 border border-slate-800 text-[11px] text-slate-300 shadow">
          <Database className={`w-3.5 h-3.5 ${dbStatus?.connected ? 'text-emerald-400' : 'text-sky-400'}`} />
          <span>{dbStatus?.mode || 'Persistent Store'}</span>
        </div>
      </div>

      {/* Center: Model Selector Dropdown */}
      <div className="pointer-events-auto relative">
        <button
          onClick={() => setModelDropdownOpen(!modelDropdownOpen)}
          className="flex items-center gap-2 px-4 py-2 rounded-2xl bg-slate-900/90 hover:bg-slate-900 border border-slate-700/80 shadow-2xl text-xs font-semibold text-slate-100 transition-colors"
        >
          <Box className="w-3.5 h-3.5 text-sky-400" />
          <span className="max-w-[160px] sm:max-w-[220px] truncate">{currentModel.name}</span>
          <ChevronDown className={`w-3.5 h-3.5 text-slate-400 transition-transform ${modelDropdownOpen ? 'rotate-180' : ''}`} />
        </button>

        {modelDropdownOpen && (
          <div className="absolute top-full mt-2 left-1/2 -translate-x-1/2 w-72 bg-slate-900 border border-slate-700 rounded-2xl shadow-2xl p-2 text-slate-200 z-50 animate-in fade-in zoom-in-95 duration-150">
            <div className="px-2.5 py-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-400">
              Select 3D Product
            </div>
            <div className="space-y-1 max-h-64 overflow-y-auto">
              {models.map((m) => {
                const isSelected = m.id === currentModel.id;
                return (
                  <button
                    key={m.id}
                    onClick={() => {
                      onSelectModel(m);
                      setModelDropdownOpen(false);
                    }}
                    className={`w-full text-left px-3 py-2 rounded-xl text-xs font-medium transition-colors flex items-center justify-between ${
                      isSelected
                        ? 'bg-sky-600 text-white font-semibold'
                        : 'hover:bg-slate-800 text-slate-300'
                    }`}
                  >
                    <span className="truncate">{m.name}</span>
                    <span className="text-[10px] opacity-70 uppercase font-mono ml-2">
                      {m.isPreset ? 'Preset' : 'Uploaded'}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="pt-2 mt-1 border-t border-slate-800">
              <button
                onClick={() => {
                  setModelDropdownOpen(false);
                  onOpenUpload();
                }}
                className="w-full text-center py-1.5 px-3 rounded-lg bg-sky-500/10 hover:bg-sky-500/20 text-sky-400 text-xs font-semibold transition-colors flex items-center justify-center gap-1.5"
              >
                <Upload className="w-3 h-3" />
                Upload New .GLB Model
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Right: Actions (Upload, Snapshot, Tech Docs) */}
      <div className="flex items-center gap-2 pointer-events-auto">
        {/* Upload Button */}
        <button
          onClick={onOpenUpload}
          className="flex items-center gap-1.5 px-3.5 py-2 rounded-2xl bg-sky-600 hover:bg-sky-500 text-white text-xs font-semibold shadow-xl transition-all hover:scale-[1.02] cursor-pointer"
          title="Upload local GLB 3D Model"
        >
          <Upload className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">Upload Model</span>
        </button>

        {/* Snapshot / Screenshot Button */}
        <button
          onClick={onCaptureSnapshot}
          className="p-2 sm:px-3 sm:py-2 rounded-2xl bg-slate-900/90 hover:bg-slate-800 border border-slate-700/80 text-slate-200 hover:text-white text-xs font-semibold shadow-xl transition-colors flex items-center gap-1.5 cursor-pointer"
          title="Capture High-Res Snapshot"
        >
          <Camera className="w-4 h-4 text-emerald-400" />
          <span className="hidden md:inline">Snapshot</span>
        </button>

        {/* Technical Documentation Modal Trigger */}
        <button
          onClick={onOpenDocs}
          className="p-2 sm:px-3 sm:py-2 rounded-2xl bg-slate-900/90 hover:bg-slate-800 border border-slate-700/80 text-slate-200 hover:text-white text-xs font-semibold shadow-xl transition-colors flex items-center gap-1.5 cursor-pointer"
          title="View Technical Architecture Document"
        >
          <FileText className="w-4 h-4 text-amber-400" />
          <span className="hidden md:inline">Architecture & Docs</span>
        </button>
      </div>
    </header>
  );
};
