import React, { useState } from 'react';
import { MaterialTab } from './tabs/MaterialTab.tsx';
import { LightingTab } from './tabs/LightingTab.tsx';
import { ModelInfoTab } from './tabs/ModelInfoTab.tsx';
import { HotspotsTab } from './tabs/HotspotsTab.tsx';
import { PresetsTab } from './tabs/PresetsTab.tsx';
import {
  Annotation,
  LightingSettings,
  MaterialSettings,
  ModelMetadata,
  ViewerConfig,
} from '../types/viewer.ts';
import {
  Palette,
  Sun,
  Grid,
  MapPin,
  Bookmark,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';

interface BottomDockProps {
  materialSettings: MaterialSettings;
  onChangeMaterial: (settings: MaterialSettings) => void;
  lightingSettings: LightingSettings;
  onChangeLighting: (settings: LightingSettings) => void;
  wireframe: boolean;
  onToggleWireframe: (val: boolean) => void;
  autoRotate: boolean;
  onToggleAutoRotate: (val: boolean) => void;
  autoRotateSpeed: number;
  onChangeAutoRotateSpeed: (val: number) => void;
  metadata?: ModelMetadata;
  onSetCameraView: (view: 'iso' | 'front' | 'top' | 'side') => void;
  onResetCamera: () => void;
  annotations: Annotation[];
  isAddingHotspot: boolean;
  onStartAddHotspot: () => void;
  onCancelAddHotspot: () => void;
  onFocusHotspot: (ann: Annotation) => void;
  onDeleteHotspot: (id: string) => void;
  savedConfigs: ViewerConfig[];
  onLoadConfig: (config: ViewerConfig) => void;
  onSaveCurrentConfig: (title: string) => Promise<void>;
  onDeleteConfig: (id: string) => Promise<void>;
  dbStatus?: { connected: boolean; mode: string };
}

type TabType = 'materials' | 'lighting' | 'display' | 'hotspots' | 'presets';

export const BottomDock: React.FC<BottomDockProps> = ({
  materialSettings,
  onChangeMaterial,
  lightingSettings,
  onChangeLighting,
  wireframe,
  onToggleWireframe,
  autoRotate,
  onToggleAutoRotate,
  autoRotateSpeed,
  onChangeAutoRotateSpeed,
  metadata,
  onSetCameraView,
  onResetCamera,
  annotations,
  isAddingHotspot,
  onStartAddHotspot,
  onCancelAddHotspot,
  onFocusHotspot,
  onDeleteHotspot,
  savedConfigs,
  onLoadConfig,
  onSaveCurrentConfig,
  onDeleteConfig,
  dbStatus,
}) => {
  const [activeTab, setActiveTab] = useState<TabType>('materials');
  const [isCollapsed, setIsCollapsed] = useState(false);

  const tabs: { id: TabType; label: string; icon: React.ReactNode }[] = [
    { id: 'materials', label: 'Materials & Finish', icon: <Palette className="w-4 h-4" /> },
    { id: 'lighting', label: 'Studio & Lights', icon: <Sun className="w-4 h-4" /> },
    { id: 'display', label: 'Wireframe & Specs', icon: <Grid className="w-4 h-4" /> },
    {
      id: 'hotspots',
      label: `Hotspots (${annotations.length})`,
      icon: <MapPin className="w-4 h-4" />,
    },
    {
      id: 'presets',
      label: `Presets (${savedConfigs.length})`,
      icon: <Bookmark className="w-4 h-4" />,
    },
  ];

  return (
    <div
      className={`fixed bottom-4 left-1/2 -translate-x-1/2 z-20 transition-all duration-300 w-[95vw] max-w-[960px] ${
        isCollapsed ? 'translate-y-[calc(100%-42px)]' : 'translate-y-0'
      }`}
    >
      {/* Collapse / Expand Tab Bar Header Button */}
      <div className="flex justify-center mb-1">
        <button
          onClick={() => setIsCollapsed(!isCollapsed)}
          className="flex items-center gap-1.5 px-4 py-1 rounded-t-xl bg-slate-900/95 border-t border-x border-slate-700/80 text-[11px] font-semibold text-slate-300 hover:text-white shadow-lg transition-colors cursor-pointer"
        >
          {isCollapsed ? (
            <>
              <ChevronUp className="w-3.5 h-3.5 text-sky-400" />
              <span>Show Studio Controls</span>
            </>
          ) : (
            <>
              <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
              <span>Cinema Mode (Hide Controls)</span>
            </>
          )}
        </button>
      </div>

      {/* Main Glassmorphic Dock Container */}
      <div className="bg-slate-900/95 border border-slate-700/80 rounded-2xl shadow-2xl overflow-hidden">
        {/* Navigation Tabs */}
        <div className="flex items-center border-b border-slate-800 bg-slate-950/50 px-2 pt-1.5 overflow-x-auto no-scrollbar">
          {tabs.map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => {
                  setActiveTab(tab.id);
                  if (isCollapsed) setIsCollapsed(false);
                }}
                className={`flex items-center gap-2 px-4 py-2.5 text-xs font-semibold rounded-t-xl transition-all whitespace-nowrap border-b-2 ${
                  isActive
                    ? 'border-sky-500 text-sky-400 bg-slate-900'
                    : 'border-transparent text-slate-400 hover:text-slate-200 hover:bg-slate-900/50'
                }`}
              >
                {tab.icon}
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Tab Content Panels */}
        <div className="p-4 max-h-[38vh] overflow-y-auto">
          {activeTab === 'materials' && (
            <MaterialTab materialSettings={materialSettings} onChange={onChangeMaterial} />
          )}

          {activeTab === 'lighting' && (
            <LightingTab lightingSettings={lightingSettings} onChange={onChangeLighting} />
          )}

          {activeTab === 'display' && (
            <ModelInfoTab
              wireframe={wireframe}
              onToggleWireframe={onToggleWireframe}
              autoRotate={autoRotate}
              onToggleAutoRotate={onToggleAutoRotate}
              autoRotateSpeed={autoRotateSpeed}
              onChangeAutoRotateSpeed={onChangeAutoRotateSpeed}
              metadata={metadata}
              onSetCameraView={onSetCameraView}
              onResetCamera={onResetCamera}
            />
          )}

          {activeTab === 'hotspots' && (
            <HotspotsTab
              annotations={annotations}
              isAddingHotspot={isAddingHotspot}
              onStartAddHotspot={onStartAddHotspot}
              onCancelAddHotspot={onCancelAddHotspot}
              onFocusHotspot={onFocusHotspot}
              onDeleteHotspot={onDeleteHotspot}
            />
          )}

          {activeTab === 'presets' && (
            <PresetsTab
              savedConfigs={savedConfigs}
              onLoadConfig={onLoadConfig}
              onSaveCurrentConfig={onSaveCurrentConfig}
              onDeleteConfig={onDeleteConfig}
              dbStatus={dbStatus}
            />
          )}
        </div>
      </div>
    </div>
  );
};
