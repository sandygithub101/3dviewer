import React from 'react';
import { EnvironmentPreset, LightingSettings } from '../../types/viewer.ts';
import { Sun, Sparkles, Sliders, Moon } from 'lucide-react';

interface LightingTabProps {
  lightingSettings: LightingSettings;
  onChange: (settings: LightingSettings) => void;
}

const BG_COLOR_PRESETS = [
  { name: 'Dark Void', color: '#0a0d14' },
  { name: 'Cyber Navy', color: '#0b1329' },
  { name: 'Warm Charcoal', color: '#1c130e' },
  { name: 'Slate Gray', color: '#1e293b' },
  { name: 'Studio White', color: '#f8fafc' },
  { name: 'Neutral Gray', color: '#475569' },
];

const ENVIRONMENT_PRESETS: { id: EnvironmentPreset; name: string; desc: string }[] = [
  { id: 'studio', name: 'Studio Softbox', desc: 'Balanced neutral product reflections' },
  { id: 'sunset', name: 'Sunset Warmth', desc: 'Golden hour amber rim lighting' },
  { id: 'neon', name: 'Neon Cyberpunk', desc: 'Cyan & magenta dual edge reflections' },
  { id: 'warehouse', name: 'Industrial Hall', desc: 'Subtle diffuse warehouse lighting' },
  { id: 'neutral', name: 'Minimalist Clean', desc: 'Flat studio even distribution' },
];

export const LightingTab: React.FC<LightingTabProps> = ({ lightingSettings, onChange }) => {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 text-slate-200">
      {/* 1. Background Color Picker */}
      <div>
        <div className="flex items-center justify-between mb-2">
          <label className="text-xs font-semibold text-slate-300 flex items-center gap-1.5">
            <Moon className="w-3.5 h-3.5 text-sky-400" />
            Background Color
          </label>
          <div className="flex items-center gap-2">
            <input
              type="color"
              value={lightingSettings.backgroundColor}
              onChange={(e) => onChange({ ...lightingSettings, backgroundColor: e.target.value })}
              className="w-5 h-5 rounded cursor-pointer border border-slate-600 bg-transparent"
              title="Custom Background Color"
            />
            <span className="font-mono text-[11px] text-slate-400 uppercase">
              {lightingSettings.backgroundColor}
            </span>
          </div>
        </div>

        <div className="flex flex-wrap gap-2 mb-3">
          {BG_COLOR_PRESETS.map((p) => (
            <button
              key={p.color}
              onClick={() => onChange({ ...lightingSettings, backgroundColor: p.color })}
              style={{ backgroundColor: p.color }}
              title={p.name}
              className={`w-7 h-7 rounded-lg border transition-all ${
                lightingSettings.backgroundColor.toLowerCase() === p.color.toLowerCase()
                  ? 'border-sky-400 scale-105 ring-2 ring-sky-400/40 shadow-lg'
                  : 'border-slate-700 hover:scale-105'
              }`}
            />
          ))}
        </div>
      </div>

      {/* 2. Light Setup (Directional Key + Ambient) */}
      <div className="space-y-3">
        {/* Directional Key Light */}
        <div>
          <div className="flex justify-between text-xs mb-1">
            <span className="text-slate-400 flex items-center gap-1">
              <Sun className="w-3.5 h-3.5 text-amber-400" />
              Directional Key Light
            </span>
            <span className="font-mono text-slate-300">
              {lightingSettings.directionalLightIntensity.toFixed(1)}x
            </span>
          </div>
          <input
            type="range"
            min="0"
            max="4"
            step="0.1"
            value={lightingSettings.directionalLightIntensity}
            onChange={(e) =>
              onChange({ ...lightingSettings, directionalLightIntensity: parseFloat(e.target.value) })
            }
            className="w-full accent-sky-500 h-1.5 bg-slate-800 rounded-lg cursor-pointer"
          />
        </div>

        {/* Ambient Light */}
        <div>
          <div className="flex justify-between text-xs mb-1">
            <span className="text-slate-400 flex items-center gap-1">
              <Sliders className="w-3.5 h-3.5 text-sky-400" />
              Ambient Fill Light
            </span>
            <span className="font-mono text-slate-300">
              {lightingSettings.ambientLightIntensity.toFixed(1)}x
            </span>
          </div>
          <input
            type="range"
            min="0"
            max="3"
            step="0.1"
            value={lightingSettings.ambientLightIntensity}
            onChange={(e) =>
              onChange({ ...lightingSettings, ambientLightIntensity: parseFloat(e.target.value) })
            }
            className="w-full accent-sky-500 h-1.5 bg-slate-800 rounded-lg cursor-pointer"
          />
        </div>

        {/* Environment Reflection Intensity */}
        <div>
          <div className="flex justify-between text-xs mb-1">
            <span className="text-slate-400">Environment Reflection</span>
            <span className="font-mono text-slate-300">
              {lightingSettings.environmentIntensity.toFixed(1)}x
            </span>
          </div>
          <input
            type="range"
            min="0"
            max="3"
            step="0.1"
            value={lightingSettings.environmentIntensity}
            onChange={(e) =>
              onChange({ ...lightingSettings, environmentIntensity: parseFloat(e.target.value) })
            }
            className="w-full accent-sky-500 h-1.5 bg-slate-800 rounded-lg cursor-pointer"
          />
        </div>
      </div>

      {/* 3. HDRI Environment Preset */}
      <div>
        <label className="text-xs font-semibold text-slate-300 flex items-center gap-1.5 mb-2">
          <Sparkles className="w-3.5 h-3.5 text-sky-400" />
          HDRI Studio Environment
        </label>
        <div className="space-y-1.5">
          {ENVIRONMENT_PRESETS.map((env) => (
            <button
              key={env.id}
              onClick={() => onChange({ ...lightingSettings, environmentPreset: env.id })}
              className={`w-full px-3 py-1.5 rounded-lg text-xs font-medium text-left transition-colors flex items-center justify-between ${
                lightingSettings.environmentPreset === env.id
                  ? 'bg-sky-600 text-white font-semibold'
                  : 'bg-slate-800/80 hover:bg-slate-800 text-slate-300'
              }`}
            >
              <div>
                <div className="font-medium">{env.name}</div>
                <div className="text-[10px] opacity-75">{env.desc}</div>
              </div>
              {lightingSettings.environmentPreset === env.id && (
                <div className="w-2 h-2 rounded-full bg-white" />
              )}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};
