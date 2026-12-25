import React, { useState } from 'react';
import { Annotation } from '../types/viewer.ts';
import { MapPin, X, Eye, Trash2, Crosshair } from 'lucide-react';

interface HotspotOverlayProps {
  annotations: Annotation[];
  screenPositions: Array<{ id: string; screenX: number; screenY: number; visible: boolean }>;
  isAddingHotspot: boolean;
  onFocusHotspot: (ann: Annotation) => void;
  onDeleteHotspot: (id: string) => void;
  onCancelAdd: () => void;
}

export const HotspotOverlay: React.FC<HotspotOverlayProps> = ({
  annotations,
  screenPositions,
  isAddingHotspot,
  onFocusHotspot,
  onDeleteHotspot,
  onCancelAdd,
}) => {
  const [selectedHotspotId, setSelectedHotspotId] = useState<string | null>(null);

  const selectedAnnotation = annotations.find((a) => a.id === selectedHotspotId);
  const selectedPos = screenPositions.find((p) => p.id === selectedHotspotId);

  return (
    <div className="absolute inset-0 pointer-events-none z-10 overflow-hidden">
      {/* Banner when in Add Hotspot mode */}
      {isAddingHotspot && (
        <div className="absolute top-20 left-1/2 -translate-x-1/2 pointer-events-auto bg-slate-900/95 border border-sky-500/50 text-white px-5 py-2.5 rounded-full shadow-2xl flex items-center gap-3">
          <Crosshair className="w-4 h-4 text-sky-400 animate-spin" />
          <span className="text-sm font-medium text-slate-100">Click anywhere on the 3D model to place hotspot</span>
          <button
            onClick={onCancelAdd}
            className="text-xs bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white px-2.5 py-1 rounded-full transition-colors flex items-center gap-1"
          >
            <X className="w-3 h-3" /> Cancel
          </button>
        </div>
      )}

      {/* 3D Hotspot Markers */}
      {screenPositions.map((pos, index) => {
        if (!pos.visible) return null;
        const ann = annotations.find((a) => a.id === pos.id);
        if (!ann) return null;
        const isSelected = selectedHotspotId === pos.id;

        return (
          <div
            key={pos.id}
            style={{
              left: `${pos.screenX}px`,
              top: `${pos.screenY}px`,
              transform: 'translate(-50%, -50%)',
            }}
            className="absolute pointer-events-auto"
          >
            <button
              onClick={() => {
                setSelectedHotspotId(isSelected ? null : pos.id);
                onFocusHotspot(ann);
              }}
              className={`relative group flex items-center justify-center transition-all ${
                isSelected ? 'scale-125' : 'hover:scale-110'
              }`}
              title={ann.title}
            >
              {/* Ping glow ring */}
              <span className="absolute w-8 h-8 rounded-full bg-sky-500/30 -z-10 group-hover:scale-125 transition-transform" />
              
              {/* Center badge */}
              <span className="w-6 h-6 rounded-full bg-sky-500 border-2 border-white shadow-lg flex items-center justify-center text-[10px] font-bold text-white">
                {index + 1}
              </span>

              {/* Hover tooltip label */}
              {!isSelected && (
                <span className="absolute left-full ml-2 px-2 py-0.5 bg-slate-900/90 text-slate-200 text-xs font-medium rounded whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity border border-slate-700/60 shadow">
                  {ann.title}
                </span>
              )}
            </button>
          </div>
        );
      })}

      {/* Selected Hotspot Modal Card */}
      {selectedAnnotation && selectedPos && selectedPos.visible && (
        <div
          style={{
            left: `${Math.min(Math.max(selectedPos.screenX + 20, 20), window.innerWidth - 320)}px`,
            top: `${Math.min(Math.max(selectedPos.screenY - 40, 70), window.innerHeight - 260)}px`,
          }}
          className="absolute pointer-events-auto w-72 bg-slate-900/95 border border-slate-700/80 rounded-xl shadow-2xl p-4 text-white animate-in fade-in zoom-in-95 duration-150"
        >
          <div className="flex items-start justify-between gap-2 border-b border-slate-800 pb-2 mb-2.5">
            <div className="flex items-center gap-2">
              <span className="w-5 h-5 rounded-full bg-sky-500 text-white flex items-center justify-center text-[10px] font-bold">
                <MapPin className="w-3 h-3" />
              </span>
              <h4 className="font-semibold text-sm text-slate-100 truncate">{selectedAnnotation.title}</h4>
            </div>
            <button
              onClick={() => setSelectedHotspotId(null)}
              className="text-slate-400 hover:text-white p-0.5 rounded transition-colors"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>

          <p className="text-xs text-slate-300 leading-relaxed mb-3">
            {selectedAnnotation.description || 'No description provided for this hotspot.'}
          </p>

          <div className="flex items-center justify-between pt-2 border-t border-slate-800/80">
            <button
              onClick={() => onFocusHotspot(selectedAnnotation)}
              className="text-xs flex items-center gap-1.5 text-sky-400 hover:text-sky-300 font-medium py-1 px-2 rounded hover:bg-slate-800/80 transition-colors"
            >
              <Eye className="w-3.5 h-3.5" /> Focus View
            </button>
            <button
              onClick={() => {
                onDeleteHotspot(selectedAnnotation.id);
                setSelectedHotspotId(null);
              }}
              className="text-xs flex items-center gap-1.5 text-rose-400 hover:text-rose-300 font-medium py-1 px-2 rounded hover:bg-slate-800/80 transition-colors"
            >
              <Trash2 className="w-3.5 h-3.5" /> Remove
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
