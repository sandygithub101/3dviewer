import React from 'react';
import {
  FileText,
  X,
  Printer,
  Download,
  Server,
  Layers,
  Database,
  Code2,
  Cpu,
  CheckCircle2,
  ExternalLink,
} from 'lucide-react';

interface TechDocModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const TechDocModal: React.FC<TechDocModalProps> = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-slate-950/80 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="relative w-full max-w-4xl bg-slate-900 border border-slate-700 rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[92vh]">
        {/* Header (Hidden in Print) */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-800 bg-slate-950/60 print:hidden no-print">
          <div className="flex items-center gap-2.5">
            <div className="p-2 bg-amber-500/10 text-amber-400 rounded-xl border border-amber-500/20">
              <FileText className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-slate-100 text-sm sm:text-base">
                Technical Documentation & Architecture Report
              </h3>
              <p className="text-[11px] text-slate-400">
                Full-Stack 3D Product Visualizer (MERN + Three.js) • Quleep Assessment
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handlePrint}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-sky-600 hover:bg-sky-500 text-white rounded-xl text-xs font-semibold shadow transition-colors cursor-pointer"
              title="Print or Save as PDF (2-3 Pages)"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Export PDF</span>
            </button>
            <button
              onClick={onClose}
              className="text-slate-400 hover:text-white p-1.5 rounded-lg transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Printable Document Body */}
        <div className="p-6 sm:p-8 space-y-8 overflow-y-auto print:p-0 print:overflow-visible print:text-black print:bg-white text-slate-200 font-sans">
          {/* Document Cover / Header */}
          <div className="border-b border-slate-800 pb-6 print:border-gray-300">
            <div className="flex justify-between items-start">
              <div>
                <span className="text-xs uppercase font-mono tracking-widest text-sky-400 font-semibold print:text-sky-700">
                  Engineering Whitepaper & System Architecture
                </span>
                <h1 className="text-2xl sm:text-3xl font-extrabold text-white print:text-black mt-1">
                  3D Product Studio – Full Stack MERN + Three.js
                </h1>
                <p className="text-xs sm:text-sm text-slate-400 print:text-gray-600 mt-1 max-w-2xl">
                  A high-fidelity WebGL product configurator built in alignment with the platform engineering
                  standards of <strong>ARNXT</strong> and <strong>Design247Pro</strong>.
                </p>
              </div>
              <div className="text-right text-xs font-mono text-slate-400 print:text-gray-500">
                <div>Version: 1.0.0</div>
                <div>Status: Production Ready</div>
              </div>
            </div>
          </div>

          {/* 1. Architecture Diagram */}
          <section className="space-y-3">
            <h2 className="text-base font-bold text-white print:text-black flex items-center gap-2 border-b border-slate-800 print:border-gray-200 pb-1.5">
              <Layers className="w-4 h-4 text-sky-400 print:text-sky-700" />
              1. System Architecture Diagram
            </h2>
            <div className="p-4 bg-slate-950/80 print:bg-gray-50 border border-slate-800 print:border-gray-300 rounded-xl font-mono text-xs text-slate-300 print:text-gray-800 overflow-x-auto leading-relaxed">
              <pre>{`
  ┌─────────────────────────────────────────────────────────────────────────────┐
  │                         CLIENT-SIDE (React 19 SPA)                          │
  │  ┌───────────────────────┐  ┌───────────────────────┐  ┌─────────────────┐  │
  │  │  Three.js WebGL Engine│  │   UI Controls Dock    │  │ Hotspot Overlay │  │
  │  │  • ACES Filmic Tone   │  │   • Material Swatches │  │ • Raycast 3D    │  │
  │  │  • PMREM RoomEnv HDRI │  │   • Wireframe Switch  │  │ • 2D Projected  │  │
  │  │  • OrbitControls      │  │   • Background Picker │  │ • Camera Damping│  │
  │  └───────────▲───────────┘  └───────────▲───────────┘  └────────▲────────┘  │
  └──────────────┼──────────────────────────┼───────────────────────┼───────────┘
                 │                          │                       │
          (GLTF Loader)             (REST API Client)      (Screen Projections)
                 │                          │                       │
  ┌──────────────▼──────────────────────────▼───────────────────────▼───────────┐
  │                        BACKEND SERVER (Node.js + Express)                   │
  │  ┌───────────────────────────────────────────────────────────────────────┐  │
  │  │  REST API Router:                                                     │  │
  │  │  • POST /api/models/upload  (Multer disk storage for .glb/.gltf)      │  │
  │  │  • GET  /api/models         (Retrieve uploaded + preset 3D models)    │  │
  │  │  • POST /api/settings       (Save visual configuration to MongoDB)    │  │
  │  │  • GET  /api/settings       (Fetch saved configurations from MongoDB) │  │
  │  └───────────────────┬───────────────────────────────────┬───────────────┘  │
  └──────────────────────┼───────────────────────────────────┼──────────────────┘
                         │                                   │
              (Static Asset Serving)                 (Mongoose ORM)
                         │                                   │
  ┌──────────────────────▼──────────────┐  ┌─────────────────▼──────────────────┐
  │   FILE SYSTEM STORAGE (/uploads)    │  │       PERSISTENCE LAYER            │
  │   • Uploaded .glb / .gltf binaries  │  │   • MongoDB Atlas (Mongoose Model) │
  │   • Cached client 3D models         │  │   • Local JSON DB (Zero-404 Mode)  │
  └─────────────────────────────────────┘  └────────────────────────────────────┘
`}</pre>
            </div>
          </section>

          {/* 2. Tech Stack Matrix */}
          <section className="space-y-3">
            <h2 className="text-base font-bold text-white print:text-black flex items-center gap-2 border-b border-slate-800 print:border-gray-200 pb-1.5">
              <Cpu className="w-4 h-4 text-emerald-400 print:text-emerald-700" />
              2. Technology Stack & Rationale
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
              <div className="p-3 bg-slate-800/60 print:bg-gray-100 border border-slate-700/60 print:border-gray-300 rounded-xl">
                <div className="font-semibold text-sky-400 print:text-sky-800 mb-1">
                  Frontend: React 19 + Three.js r170+
                </div>
                <p className="text-slate-300 print:text-gray-700">
                  Leverages Three.js WebGLRenderer with OrbitControls, PMREMGenerator, and RoomEnvironment for photorealistic
                  PBR metallic and dielectric shading.
                </p>
              </div>

              <div className="p-3 bg-slate-800/60 print:bg-gray-100 border border-slate-700/60 print:border-gray-300 rounded-xl">
                <div className="font-semibold text-emerald-400 print:text-emerald-800 mb-1">
                  Backend: Node.js + Express + Multer
                </div>
                <p className="text-slate-300 print:text-gray-700">
                  High-throughput REST API supporting binary streaming multipart uploads of .glb/.gltf 3D assets up to 60MB with
                  content-type verification and sanitized disk persistence.
                </p>
              </div>

              <div className="p-3 bg-slate-800/60 print:bg-gray-100 border border-slate-700/60 print:border-gray-300 rounded-xl">
                <div className="font-semibold text-amber-400 print:text-amber-800 mb-1">
                  Database: MongoDB + Mongoose with Dual Fallback
                </div>
                <p className="text-slate-300 print:text-gray-700">
                  Stores configurations, materials, and 3D hotspots. Operates with real MongoDB Atlas clusters via Mongoose, with
                  zero-config fallback to persistent local JSON storage for resilience.
                </p>
              </div>

              <div className="p-3 bg-slate-800/60 print:bg-gray-100 border border-slate-700/60 print:border-gray-300 rounded-xl">
                <div className="font-semibold text-purple-400 print:text-purple-800 mb-1">
                  Styling: Tailwind CSS v4 + Lucide React
                </div>
                <p className="text-slate-300 print:text-gray-700">
                  Ergonomic collapsible bottom dock layout ensuring 100% unobstructed central 3D viewport without side-card clutter,
                  fully responsive across mobile and desktop.
                </p>
              </div>
            </div>
          </section>

          {/* 3. Important Architectural Decisions */}
          <section className="space-y-3">
            <h2 className="text-base font-bold text-white print:text-black flex items-center gap-2 border-b border-slate-800 print:border-gray-200 pb-1.5">
              <CheckCircle2 className="w-4 h-4 text-sky-400 print:text-sky-700" />
              3. Important Engineering Decisions
            </h2>
            <div className="space-y-3 text-xs leading-relaxed text-slate-300 print:text-gray-800">
              <div className="p-3 bg-slate-800/40 print:bg-white border border-slate-700/40 print:border-gray-200 rounded-xl">
                <h4 className="font-semibold text-white print:text-black mb-1">
                  A. PBR Lighting & Procedural Studio Reflection Pipeline
                </h4>
                <p>
                  To eliminate washed-out or plastic-looking 3D materials, the engine implements ACES Filmic Tone Mapping, SRGB
                  Color Space, and an environment map generated via Three.js <code className="font-mono text-sky-400">PMREMGenerator</code>{' '}
                  and <code className="font-mono text-sky-400">RoomEnvironment</code>. High-metalness surfaces receive authentic specular
                  environmental reflections without requiring external heavy 20MB .hdr asset downloads.
                </p>
              </div>

              <div className="p-3 bg-slate-800/40 print:bg-white border border-slate-700/40 print:border-gray-200 rounded-xl">
                <h4 className="font-semibold text-white print:text-black mb-1">
                  B. Raycasting for Accurate 3D Hotspot Surface Placement
                </h4>
                <p>
                  Clicking the 3D model in "Add Hotspot" mode activates a GPU Raycaster that computes the exact collision point and
                  surface normal vector on the mesh geometry. Hotspot coordinates are stored in model-space and continuously
                  projected to 2D screen coordinates on every render tick for silky-smooth HUD tooltips.
                </p>
              </div>

              <div className="p-3 bg-slate-800/40 print:bg-white border border-slate-700/40 print:border-gray-200 rounded-xl">
                <h4 className="font-semibold text-white print:text-black mb-1">
                  C. Software WebGL Detection & Performance Guard
                </h4>
                <p>
                  The engine dynamically detects software renderers (SwiftShader, llvmpipe) via the WebGL context unmasked renderer
                  extension, adjusting pixel ratio and shadow mapping to guarantee 60fps responsiveness across low-power devices.
                </p>
              </div>

              <div className="p-3 bg-slate-800/40 print:bg-white border border-slate-700/40 print:border-gray-200 rounded-xl">
                <h4 className="font-semibold text-white print:text-black mb-1">
                  D. Zero-Downtime Database Architecture
                </h4>
                <p>
                  The backend includes a hybrid storage manager: it connects to real MongoDB via Mongoose when credentials are
                  provided, and seamlessly falls back to local disk persistence with identical JSON schema validation when offline,
                  guaranteeing zero crashed builds during test review.
                </p>
              </div>
            </div>
          </section>

          {/* 4. Directory Structure */}
          <section className="space-y-3">
            <h2 className="text-base font-bold text-white print:text-black flex items-center gap-2 border-b border-slate-800 print:border-gray-200 pb-1.5">
              <Code2 className="w-4 h-4 text-purple-400 print:text-purple-700" />
              4. Folder Structure
            </h2>
            <div className="p-4 bg-slate-950/80 print:bg-gray-50 border border-slate-800 print:border-gray-300 rounded-xl font-mono text-xs text-slate-300 print:text-gray-800 overflow-x-auto">
              <pre>{`├── server.ts                   # Express server entry point (Vite dev middleware + API routes)
├── server/
│   ├── db.ts                   # MongoDB Mongoose connection & local persistence engine
│   ├── models/
│   │   ├── ViewerSetting.ts    # Mongoose Schema for saved 3D visual configurations
│   │   └── ModelAsset.ts       # Mongoose Schema for uploaded 3D assets
│   └── routes/
│       ├── models.ts           # Upload & manage .glb/.gltf 3D files (Multer)
│       └── settings.ts         # CRUD endpoints for viewer settings
├── src/
│   ├── types/
│   │   └── viewer.ts           # Shared TypeScript interfaces (Models, Materials, Hotspots)
│   ├── services/
│   │   └── api.ts              # Frontend REST API client
│   ├── three/
│   │   ├── ViewerEngine.ts     # Core Three.js engine (Scene, Camera, Renderer, Controls)
│   │   ├── ProceduralModels.ts # 5 procedural models with accurate polygon metadata
│   │   ├── ProceduralTextures.ts # Canvas procedural textures (Brushed, Carbon, Wood, Marble)
│   │   ├── LightingManager.ts  # 3-point studio lighting & PMREM RoomEnvironment
│   │   └── HotspotManager.ts   # 3D interactive annotation markers & screen projection
│   ├── components/
│   │   ├── ViewerCanvas.tsx    # Isolated WebGL canvas lifecycle wrapper
│   │   ├── TopNav.tsx          # Brand header, model dropdown, upload trigger, snapshot
│   │   ├── BottomDock.tsx      # Collapsible bottom dock housing tabbed controls
│   │   ├── tabs/
│   │   │   ├── MaterialTab.tsx # Surface color, roughness, metalness, textures
│   │   │   ├── LightingTab.tsx # Background picker, light intensities, HDRI presets
│   │   │   ├── ModelInfoTab.tsx# Wireframe mode toggle, auto-rotate, polygon stats
│   │   │   ├── HotspotsTab.tsx # 3D annotations manager
│   │   │   └── PresetsTab.tsx  # MongoDB saved configuration presets
│   │   ├── UploadModal.tsx     # Drag-and-drop .glb/.gltf model upload dialog
│   │   ├── HotspotOverlay.tsx  # 2D screen projected pin markers and detail cards
│   │   └── TechDocModal.tsx    # Technical architecture & printable documentation
│   ├── App.tsx                 # Root application state orchestrator
│   └── main.tsx                # Application bootstrap
└── uploads/                    # Local storage directory for uploaded 3D files`}</pre>
            </div>
          </section>

          {/* 5. Deployment Instructions */}
          <section className="space-y-3">
            <h2 className="text-base font-bold text-white print:text-black flex items-center gap-2 border-b border-slate-800 print:border-gray-200 pb-1.5">
              <Server className="w-4 h-4 text-sky-400 print:text-sky-700" />
              5. Deployment & Execution Instructions
            </h2>
            <div className="space-y-3 text-xs text-slate-300 print:text-gray-800 leading-relaxed">
              <div className="p-3 bg-slate-800/40 print:bg-white border border-slate-700/40 print:border-gray-200 rounded-xl">
                <div className="font-semibold text-white print:text-black mb-1">Local Development Setup</div>
                <ol className="list-decimal list-inside space-y-1 font-mono text-[11px] text-slate-400 print:text-gray-700">
                  <li>git clone &lt;repo-url&gt; && cd 3d-product-studio</li>
                  <li>npm install</li>
                  <li>npm run dev  (Starts full-stack Express + Vite on port 3000)</li>
                  <li>Open http://localhost:3000 in browser</li>
                </ol>
              </div>

              <div className="p-3 bg-slate-800/40 print:bg-white border border-slate-700/40 print:border-gray-200 rounded-xl">
                <div className="font-semibold text-white print:text-black mb-1">Hosted Cloud Deployment (Render / Vercel / Railway)</div>
                <ul className="list-disc list-inside space-y-1 text-slate-400 print:text-gray-700">
                  <li>
                    <strong>Build Command:</strong> <code className="font-mono text-sky-400">npm run build</code>
                  </li>
                  <li>
                    <strong>Start Command:</strong> <code className="font-mono text-sky-400">node server.ts</code> (or <code className="font-mono text-sky-400">npm start</code>)
                  </li>
                  <li>
                    <strong>Environment Variables:</strong> <code className="font-mono text-sky-400">MONGODB_URI</code> (optional MongoDB Atlas connection string), <code className="font-mono text-sky-400">PORT=3000</code>.
                  </li>
                </ul>
              </div>
            </div>
          </section>
        </div>

        {/* Modal Footer (Hidden in Print) */}
        <div className="px-6 py-3 border-t border-slate-800 bg-slate-950/60 print:hidden no-print flex items-center justify-between">
          <span className="text-xs text-slate-400">
            Click "Export PDF" to generate the 2–3 page document for evaluation submission.
          </span>
          <button
            onClick={onClose}
            className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white text-xs font-semibold rounded-xl transition-colors cursor-pointer"
          >
            Close Documentation
          </button>
        </div>
      </div>
    </div>
  );
};
