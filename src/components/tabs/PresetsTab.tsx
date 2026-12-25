import React, { useState } from 'react';
import { ViewerConfig } from '../../types/viewer.ts';
import { Bookmark, Save, Trash2, CheckCircle2, Clock, Database } from 'lucide-react';

interface PresetsTabProps {
  savedConfigs: ViewerConfig[];
  onLoadConfig: (config: ViewerConfig) => void;
  onSaveCurrentConfig: (title: string) => Promise<void>;
  onDeleteConfig: (id: string) => Promise<void>;
  dbStatus?: { connected: boolean; mode: string };
}

export const PresetsTab: React.FC<PresetsTabProps> = ({
  savedConfigs,
  onLoadConfig,
  onSaveCurrentConfig,
  onDeleteConfig,
  dbStatus,
}) => {
  const [configTitle, setConfigTitle] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!configTitle.trim()) return;
    setIsSaving(true);
    try {
      await onSaveCurrentConfig(configTitle.trim());
      setConfigTitle('');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="text-slate-200">
      {/* Save Current Configuration Bar */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 mb-4 p-3 bg-slate-800/80 border border-slate-700/60 rounded-xl">
        <div className="flex items-center gap-2">
          <Database className="w-4 h-4 text-emerald-400" />
          <span className="text-xs font-semibold text-slate-200">
            Backend Persistence: {dbStatus?.mode || 'Active'}
          </span>
        </div>

        <form onSubmit={handleSave} className="flex items-center gap-2">
          <input
            type="text"
            placeholder="Configuration title (e.g. Luxury Gold Studio)..."
            value={configTitle}
            onChange={(e) => setConfigTitle(e.target.value)}
            className="px-3 py-1.5 bg-slate-900 border border-slate-700 rounded-lg text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-sky-500 w-64"
          />
          <button
            type="submit"
            disabled={!configTitle.trim() || isSaving}
            className="px-3.5 py-1.5 bg-sky-600 hover:bg-sky-500 disabled:opacity-50 text-white text-xs font-semibold rounded-lg shadow transition-colors flex items-center gap-1.5 whitespace-nowrap"
          >
            <Save className="w-3.5 h-3.5" />
            {isSaving ? 'Saving...' : 'Save Configuration'}
          </button>
        </form>
      </div>

      {/* Saved Configurations List */}
      <div className="space-y-2">
        <label className="text-xs font-semibold text-slate-300 flex items-center gap-1.5 mb-1">
          <Bookmark className="w-3.5 h-3.5 text-sky-400" />
          Saved Viewer Configurations from MongoDB ({savedConfigs.length})
        </label>

        {savedConfigs.length === 0 ? (
          <div className="p-6 rounded-xl bg-slate-800/40 border border-slate-700/40 text-center text-xs text-slate-400">
            No saved configurations found. Customize your 3D view and click "Save Configuration" above!
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {savedConfigs.map((cfg) => {
              const id = cfg._id || cfg.id || '';
              return (
                <div
                  key={id}
                  className="p-3.5 rounded-xl bg-slate-800/80 border border-slate-700/60 hover:border-slate-500 transition-all flex flex-col justify-between group"
                >
                  <div>
                    <div className="flex items-start justify-between gap-2 mb-1.5">
                      <h5 className="font-semibold text-xs text-slate-100 truncate">{cfg.title}</h5>
                      <span
                        className="w-3.5 h-3.5 rounded-full border border-slate-600 shrink-0"
                        style={{ backgroundColor: cfg.backgroundColor }}
                        title={`Background: ${cfg.backgroundColor}`}
                      />
                    </div>
                    <div className="text-[11px] text-slate-400 mb-2">
                      Model: <span className="text-slate-300 font-medium">{cfg.modelName}</span>
                    </div>

                    <div className="flex flex-wrap gap-1 text-[10px] text-slate-400">
                      <span className="px-1.5 py-0.5 rounded bg-slate-900 border border-slate-800">
                        {cfg.wireframe ? 'Wireframe ON' : 'PBR Shaded'}
                      </span>
                      <span className="px-1.5 py-0.5 rounded bg-slate-900 border border-slate-800 capitalize">
                        {cfg.environmentPreset} HDRI
                      </span>
                      {cfg.annotations && cfg.annotations.length > 0 && (
                        <span className="px-1.5 py-0.5 rounded bg-sky-950/80 text-sky-300 border border-sky-800">
                          {cfg.annotations.length} Hotspots
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center justify-between pt-3 mt-2 border-t border-slate-700/40 text-xs">
                    <button
                      onClick={() => onLoadConfig(cfg)}
                      className="px-2.5 py-1 bg-sky-600/90 hover:bg-sky-500 text-white rounded font-medium transition-colors flex items-center gap-1"
                    >
                      <CheckCircle2 className="w-3 h-3" />
                      Apply Preset
                    </button>

                    <button
                      onClick={() => onDeleteConfig(id)}
                      className="text-slate-400 hover:text-rose-400 p-1 rounded transition-colors"
                      title="Delete Preset"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
