import React, { useState, useRef } from 'react';
import { ModelItem } from '../types/viewer.ts';
import { uploadModelFile, deleteModel } from '../services/api.ts';
import {
  UploadCloud,
  FileCode,
  X,
  CheckCircle2,
  AlertCircle,
  Loader2,
  Trash2,
  Box,
} from 'lucide-react';

interface UploadModalProps {
  isOpen: boolean;
  onClose: () => void;
  models: ModelItem[];
  onSelectModel: (model: ModelItem) => void;
  onModelUploaded: (model: ModelItem) => void;
  onModelDeleted: (id: string) => void;
}

export const UploadModal: React.FC<UploadModalProps> = ({
  isOpen,
  onClose,
  models,
  onSelectModel,
  onModelUploaded,
  onModelDeleted,
}) => {
  const [isDragging, setIsDragging] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [uploadSuccess, setUploadSuccess] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  if (!isOpen) return null;

  const handleFileProcess = async (file: File) => {
    const ext = file.name.split('.').pop()?.toLowerCase();
    if (ext !== 'glb' && ext !== 'gltf') {
      setUploadError('Invalid format. Please select a .glb or .gltf 3D file.');
      return;
    }

    if (file.size > 60 * 1024 * 1024) {
      setUploadError('File size exceeds 60MB limit.');
      return;
    }

    setUploading(true);
    setUploadError(null);
    setUploadSuccess(null);

    try {
      const uploadedItem = await uploadModelFile(file);
      setUploadSuccess(`"${file.name}" uploaded successfully to backend!`);
      onModelUploaded(uploadedItem);
      onSelectModel(uploadedItem);
      setTimeout(() => {
        onClose();
      }, 1200);
    } catch (err: any) {
      console.error('Upload failed:', err);
      // Fallback: client-side Object URL so user can still test their file immediately
      const clientUrl = URL.createObjectURL(file);
      const localFallbackItem: ModelItem = {
        id: 'local-' + Date.now(),
        name: file.name.replace(/\.[^/.]+$/, ''),
        originalName: file.name,
        fileName: file.name,
        fileUrl: clientUrl,
        fileSize: file.size,
        format: ext as 'glb' | 'gltf',
        isPreset: false,
      };
      onModelUploaded(localFallbackItem);
      onSelectModel(localFallbackItem);
      setUploadSuccess(`Loaded "${file.name}" via local buffer.`);
      setTimeout(() => {
        onClose();
      }, 1200);
    } finally {
      setUploading(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFileProcess(e.dataTransfer.files[0]);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDelete = async (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    try {
      await deleteModel(id);
      onModelDeleted(id);
    } catch (err) {
      console.error('Failed to delete model:', err);
    }
  };

  const uploadedModels = models.filter((m) => !m.isPreset);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="relative w-full max-w-xl bg-slate-900 border border-slate-700 rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[88vh]">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-800 bg-slate-950/50">
          <div className="flex items-center gap-2.5">
            <div className="p-2 bg-sky-500/10 text-sky-400 rounded-xl border border-sky-500/20">
              <UploadCloud className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-slate-100 text-sm">Upload 3D Model</h3>
              <p className="text-[11px] text-slate-400">Accepts standard .glb or .gltf binary files up to 60MB</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-white p-1 rounded-lg transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-5 overflow-y-auto">
          {/* Drag & Drop Area */}
          <div
            onDrop={handleDrop}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onClick={() => fileInputRef.current?.click()}
            className={`border-2 border-dashed rounded-2xl p-8 flex flex-col items-center justify-center text-center cursor-pointer transition-all ${
              isDragging
                ? 'border-sky-400 bg-sky-500/10 scale-[1.01]'
                : 'border-slate-700 hover:border-slate-500 bg-slate-800/40 hover:bg-slate-800/60'
            }`}
          >
            <input
              ref={fileInputRef}
              type="file"
              accept=".glb,.gltf"
              className="hidden"
              onChange={(e) => {
                if (e.target.files && e.target.files[0]) {
                  handleFileProcess(e.target.files[0]);
                }
              }}
            />

            {uploading ? (
              <div className="flex flex-col items-center gap-3">
                <Loader2 className="w-10 h-10 text-sky-400 animate-spin" />
                <p className="text-sm font-semibold text-slate-200">Processing & Storing 3D Model...</p>
                <p className="text-xs text-slate-400">Writing to Node.js backend storage</p>
              </div>
            ) : (
              <>
                <div className="w-14 h-14 rounded-2xl bg-slate-800 border border-slate-700 flex items-center justify-center text-sky-400 mb-3 shadow-inner">
                  <UploadCloud className="w-7 h-7" />
                </div>
                <h4 className="text-sm font-semibold text-slate-200 mb-1">
                  Drag and drop your 3D model here
                </h4>
                <p className="text-xs text-slate-400 mb-4">
                  or <span className="text-sky-400 underline underline-offset-2">browse files</span> on your computer
                </p>
                <div className="flex items-center gap-2 text-[11px] text-slate-500 font-mono">
                  <span className="px-2 py-0.5 rounded bg-slate-800 border border-slate-700">.GLB (Binary)</span>
                  <span className="px-2 py-0.5 rounded bg-slate-800 border border-slate-700">.GLTF</span>
                </div>
              </>
            )}
          </div>

          {/* Feedback messages */}
          {uploadError && (
            <div className="flex items-center gap-2 p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{uploadError}</span>
            </div>
          )}

          {uploadSuccess && (
            <div className="flex items-center gap-2 p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-xs">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>{uploadSuccess}</span>
            </div>
          )}

          {/* Uploaded Models History */}
          {uploadedModels.length > 0 && (
            <div>
              <h5 className="text-xs font-semibold text-slate-300 mb-2 flex items-center gap-1.5">
                <Box className="w-3.5 h-3.5 text-sky-400" />
                Your Uploaded 3D Models ({uploadedModels.length})
              </h5>
              <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
                {uploadedModels.map((item) => (
                  <div
                    key={item.id}
                    onClick={() => {
                      onSelectModel(item);
                      onClose();
                    }}
                    className="flex items-center justify-between p-2.5 rounded-xl bg-slate-800/80 hover:bg-slate-800 border border-slate-700/60 hover:border-sky-500/60 cursor-pointer transition-all group"
                  >
                    <div className="flex items-center gap-2.5 truncate">
                      <div className="p-2 rounded-lg bg-slate-700 text-sky-400 group-hover:bg-sky-500 group-hover:text-white transition-colors">
                        <FileCode className="w-4 h-4" />
                      </div>
                      <div className="truncate">
                        <div className="text-xs font-medium text-slate-200 truncate">{item.name}</div>
                        <div className="text-[10px] text-slate-400">
                          {(item.fileSize / 1024 / 1024).toFixed(2)} MB • {item.format.toUpperCase()}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-1">
                      <button
                        onClick={(e) => handleDelete(e, item.id)}
                        className="p-1.5 text-slate-400 hover:text-rose-400 rounded-lg hover:bg-slate-700/60 transition-colors"
                        title="Delete model"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-6 py-3 border-t border-slate-800 bg-slate-950/50 flex justify-end">
          <button
            onClick={onClose}
            className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white text-xs font-semibold rounded-xl transition-colors"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
