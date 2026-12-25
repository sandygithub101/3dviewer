import React from 'react';
import { Annotation } from '../../types/viewer.ts';
import { MapPin, Plus, Eye, Trash2, Crosshair } from 'lucide-react';

interface HotspotsTabProps {
  annotations: Annotation[];
  isAddingHotspot: boolean;
  onStartAddHotspot: () => void;
  onCancelAddHotspot: () => void;
  onFocusHotspot: (ann: Annotation) => void;
  onDeleteHotspot: (id: string) => void;
}

export const HotspotsTab: React.FC<HotspotsTabProps> = ({
  annotations,
  isAddingHotspot,
  onStartAddHotspot,
  onCancelAddHotspot,
  onFocusHotspot,
  onDeleteHotspot,
}) => {
  return (
    <div className="text-slate-200">
      <div className="flex items-center justify-between mb-3">
        <div>
          <h4 className="text-xs font-semibold text-slate-200 flex items-center gap-1.5">
            <MapPin className="w-3.5 h-3.5 text-sky-400" />
            3D Interactive Hotspots & Annotations ({annotations.length})
          </h4>
          <p className="text-[11px] text-slate-400">
            Pin interactive callouts onto the 3D surface to highlight key engineering features
          </p>
        </div>

        <div>
          {isAddingHotspot ? (
            <button
              onClick={onCancelAddHotspot}
              className="px-3 py-1.5 bg-rose-500/20 hover:bg-rose-500/30 text-rose-300 text-xs font-medium rounded-lg border border-rose-500/40 transition-colors"
            >
              Cancel Placement
            </button>
          ) : (
            <button
              onClick={onStartAddHotspot}
              className="px-3 py-1.5 bg-sky-600 hover:bg-sky-500 text-white text-xs font-semibold rounded-lg shadow-md transition-colors flex items-center gap-1.5"
            >
              <Plus className="w-3.5 h-3.5" />
              Add Hotspot
            </button>
          )}
        </div>
      </div>

      {/* Guide when adding */}
      {isAddingHotspot && (
        <div className="p-3 mb-3 bg-sky-950/40 border border-sky-500/40 rounded-xl text-xs text-sky-200 flex items-center gap-2">
          <Crosshair className="w-4 h-4 text-sky-400 shrink-0 animate-spin" />
          <span>
            Placement mode active. Hover over the 3D object in the viewport and <strong>click on any surface</strong> to drop an annotation pin.
          </span>
        </div>
      )}

      {/* Hotspots Grid / List */}
      {annotations.length === 0 ? (
        <div className="p-6 rounded-xl bg-slate-800/40 border border-slate-700/40 text-center text-xs text-slate-400">
          No annotations yet on this model. Click "Add Hotspot" above to highlight details.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
          {annotations.map((ann, idx) => (
            <div
              key={ann.id}
              className="p-3 rounded-xl bg-slate-800/80 border border-slate-700/60 hover:border-slate-600 transition-colors flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center gap-2 mb-1.5">
                  <span className="w-5 h-5 rounded-full bg-sky-500 text-white flex items-center justify-center text-[10px] font-bold">
                    {idx + 1}
                  </span>
                  <h5 className="font-semibold text-xs text-slate-100 truncate">{ann.title}</h5>
                </div>
                <p className="text-[11px] text-slate-300 line-clamp-2 leading-relaxed">
                  {ann.description || 'No description provided.'}
                </p>
              </div>

              <div className="flex items-center justify-between pt-2.5 mt-2 border-t border-slate-700/40 text-[11px]">
                <button
                  onClick={() => onFocusHotspot(ann)}
                  className="flex items-center gap-1 text-sky-400 hover:text-sky-300 font-medium transition-colors"
                >
                  <Eye className="w-3.5 h-3.5" />
                  Focus Camera
                </button>
                <button
                  onClick={() => onDeleteHotspot(ann.id)}
                  className="flex items-center gap-1 text-rose-400 hover:text-rose-300 transition-colors"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
