import React from 'react';
import { MaterialSettings, TexturePreset } from '../../types/viewer.ts';
import { Palette, Sparkles, Layers } from 'lucide-react';

interface MaterialTabProps {
  materialSettings: MaterialSettings;
  onChange: (settings: MaterialSettings) => void;
}

const COLOR_PRESETS = [
  { name: 'Titanium Slate', color: '#334155' },
  { name: 'Nordic Blue', color: '#1e3a8a' },
  { name: 'Emerald', color: '#064e3b' },
  { name: 'Crimson Wine', color: '#881337' },
  { name: 'Amber Gold', color: '#b45309' },
  { name: 'Obsidian Black', color: '#18181b' },
  { name: 'Platinum White', color: '#f1f5f9' },
];

const TEXTURE_PRESETS: { id: TexturePreset; name: string }[] = [
  { id: 'none', name: 'Smooth PBR' },
  { id: 'brushed', name: 'Brushed Metal' },
  { id: 'carbon', name: 'Carbon Fiber' },
  { id: 'wood', name: 'Walnut Wood' },
  { id: 'marble', name: 'Carrara Marble' },
  { id: 'hex', name: 'Sci-Fi Hex' },
  { id: 'leather', name: 'Pebble Leather' },
];

export const MaterialTab: React.FC<MaterialTabProps> = ({ materialSettings, onChange }) => {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 text-slate-200">
      {/* 1. Base Color & Presets */}
      <div>
        <div className="flex items-center justify-between mb-2">
          <label className="text-xs font-semibold text-slate-300 flex items-center gap-1.5">
            <Palette className="w-3.5 h-3.5 text-sky-400" />
            Surface Color
          </label>
          <div className="flex items-center gap-2">
            <input
              type="color"
              value={materialSettings.color}
              onChange={(e) => onChange({ ...materialSettings, color: e.target.value })}
              className="w-5 h-5 rounded cursor-pointer border border-slate-600 bg-transparent"
              title="Custom Color"
            />
            <span className="font-mono text-[11px] text-slate-400 uppercase">{materialSettings.color}</span>
          </div>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {COLOR_PRESETS.map((p) => (
            <button
              key={p.color}
              onClick={() => onChange({ ...materialSettings, color: p.color })}
              style={{ backgroundColor: p.color }}
              title={p.name}
              className={`w-6 h-6 rounded-full border transition-transform ${
                materialSettings.color.toLowerCase() === p.color.toLowerCase()
                  ? 'border-sky-400 scale-110 shadow-md ring-2 ring-sky-400/40'
                  : 'border-slate-700 hover:scale-105'
              }`}
            />
          ))}
        </div>
      </div>

      {/* 2. Physical Surface Sliders */}
      <div className="space-y-3">
        {/* Roughness */}
        <div>
          <div className="flex justify-between text-xs mb-1">
            <span className="text-slate-400">Roughness (Matte / Glossy)</span>
            <span className="font-mono text-slate-300">{Math.round(materialSettings.roughness * 100)}%</span>
          </div>
          <input
            type="range"
            min="0"
            max="1"
            step="0.02"
            value={materialSettings.roughness}
            onChange={(e) => onChange({ ...materialSettings, roughness: parseFloat(e.target.value) })}
            className="w-full accent-sky-500 h-1.5 bg-slate-800 rounded-lg cursor-pointer"
          />
        </div>

        {/* Metalness */}
        <div>
          <div className="flex justify-between text-xs mb-1">
            <span className="text-slate-400">Metalness (Alloy / Dielectric)</span>
            <span className="font-mono text-slate-300">{Math.round(materialSettings.metalness * 100)}%</span>
          </div>
          <input
            type="range"
            min="0"
            max="1"
            step="0.02"
            value={materialSettings.metalness}
            onChange={(e) => onChange({ ...materialSettings, metalness: parseFloat(e.target.value) })}
            className="w-full accent-sky-500 h-1.5 bg-slate-800 rounded-lg cursor-pointer"
          />
        </div>

        {/* Clearcoat */}
        <div>
          <div className="flex justify-between text-xs mb-1">
            <span className="text-slate-400">Clearcoat Varnish</span>
            <span className="font-mono text-slate-300">{Math.round(materialSettings.clearcoat * 100)}%</span>
          </div>
          <input
            type="range"
            min="0"
            max="1"
            step="0.05"
            value={materialSettings.clearcoat}
            onChange={(e) => onChange({ ...materialSettings, clearcoat: parseFloat(e.target.value) })}
            className="w-full accent-sky-500 h-1.5 bg-slate-800 rounded-lg cursor-pointer"
          />
        </div>
      </div>

      {/* 3. Procedural Texture Presets */}
      <div>
        <label className="text-xs font-semibold text-slate-300 flex items-center gap-1.5 mb-2">
          <Layers className="w-3.5 h-3.5 text-sky-400" />
          Surface Texture Finish
        </label>
        <div className="grid grid-cols-2 gap-1.5">
          {TEXTURE_PRESETS.map((t) => (
            <button
              key={t.id}
              onClick={() => onChange({ ...materialSettings, texturePreset: t.id })}
              className={`px-2.5 py-1.5 rounded-lg text-xs font-medium text-left transition-colors flex items-center justify-between ${
                materialSettings.texturePreset === t.id
                  ? 'bg-sky-600 text-white font-semibold'
                  : 'bg-slate-800/80 hover:bg-slate-800 text-slate-300'
              }`}
            >
              <span>{t.name}</span>
              {materialSettings.texturePreset === t.id && <Sparkles className="w-3 h-3 text-sky-200" />}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};
