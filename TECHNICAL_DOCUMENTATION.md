# Technical Documentation: 3D Product Viewer (MERN + Three.js)

**Candidate Assessment Submission**  
**Role:** Full Stack Developer (MERN + Three.js)  
**Reference Products:** [ARNXT](https://arnxt.com) • [Design247Pro](https://design247pro.com)  

---

## 1. System Architecture & Diagram

The application is structured as a full-stack MERN application with a Three.js hardware-accelerated 3D rendering pipeline:

```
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
│  │  REST API Endpoints:                                                  │  │
│  │  • POST /api/models/upload  (Multer disk storage for .glb/.gltf)      │  │
│  │  • GET  /api/models         (Retrieve uploaded + preset 3D models)    │  │
│  │  • POST /api/settings       (Save visual configuration to MongoDB)    │  │
│  │  • GET  /api/settings       (Fetch saved configurations from MongoDB) │  │
│  │  • GET  /api/health         (Server & MongoDB health status check)    │  │
│  └───────────────────┬───────────────────────────────────┬───────────────┘  │
└──────────────────────┼───────────────────────────────────┼──────────────────┘
                       │                                   │
            (Static Asset Serving)                 (Mongoose ORM)
                       │                                   │
┌──────────────────────▼──────────────┐  ┌─────────────────▼──────────────────┐
│   FILE SYSTEM STORAGE (/uploads)    │  │       PERSISTENCE LAYER            │
│   • Uploaded .glb / .gltf binaries  │  │   • MongoDB Atlas (Mongoose Model) │
│   • Cached client 3D models         │  │   • Local JSON DB (Zero-Downtime)  │
└─────────────────────────────────────┘  └────────────────────────────────────┘
```

---

## 2. Technology Stack & Tool Choices

| Tier | Technology | Rationale & Selection Criteria |
| :--- | :--- | :--- |
| **Frontend Framework** | React 19 + TypeScript | Declarative state management, rapid reactive UI updates for material controls without tearing down the WebGL canvas. |
| **3D Rendering** | Three.js (r170+) | Industry-standard WebGL framework providing `WebGLRenderer`, `PerspectiveCamera`, `OrbitControls`, and `GLTFLoader`. |
| **Styling & HUD** | Tailwind CSS v4 | Rapid glassmorphic styling, zero separate CSS bundle friction, custom `@media print` support for PDF generation. |
| **Backend Runtime** | Node.js + Express 4 | Lightweight, event-driven HTTP server supporting binary multipart streaming. |
| **File Uploads** | Multer | Robust disk storage engine with mime-type validation and size guards (60MB). |
| **Database** | MongoDB & Mongoose | Flexible document model for variable configuration schemas, lighting settings, and array of 3D annotations. |
| **Icons** | Lucide React | Crisp SVG icon suite for product configurator tools. |

---

## 3. Important Architectural Decisions

### A. Three.js PBR Rendering Pipeline & Zero-Asset Reflection
- High-metalness materials (like brushed aluminum, chrome, or polished alloys) appear completely black or flat when lit only with basic ambient lights.
- Rather than requiring heavy 20MB HDR image downloads from external servers, the application leverages Three.js `PMREMGenerator` paired with `RoomEnvironment`.
- Color management is strictly mapped to `THREE.SRGBColorSpace` with `THREE.ACESFilmicToneMapping` (exposure: 1.1) to avoid burned-out specular highlights.

### B. Raycasting for Dynamic Surface Hotspot Placement
- When users activate "Add Hotspot" mode, a pointer click event fires a Three.js `Raycaster` against the model geometry.
- It calculates both the 3D collision coordinates `(x, y, z)` and the surface face normal vector.
- During every frame tick, 3D world coordinates are projected to 2D screen viewport coordinates via `vector.project(camera)` to position interactive HTML markers cleanly without WebGL Z-buffer fighting.

### C. Collapsible Bottom Dock (Zero Viewport Occlusion)
- Inspired by the UX of **ARNXT** and **Design247Pro**, all configurator controls are consolidated into a single floating, collapsible bottom dock (`bottom: 20px; left: 50%; transform: translateX(-50%)`).
- Floating cards on the left or right flanks are avoided so the central product remains 100% visible and interactive.
- Includes a "Cinema Mode" drawer toggle to completely collapse controls for clean screenshots.

### D. Zero-Downtime Dual Storage Engine
- The backend features an intelligent database layer: if `MONGODB_URI` is specified in environment variables, it establishes a Mongoose connection to MongoDB Atlas.
- If no external URI is provided or if network partitions occur, it seamlessly falls back to a persistent JSON store (`data/settings.json`) implementing the exact same schema and CRUD contracts. This guarantees 100% test evaluation reliability out-of-the-box.

---

## 4. Folder Structure

```
├── server.ts                   # Express server entry point (Vite dev middleware + API routes)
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
└── uploads/                    # Local storage directory for uploaded 3D files
```

---

## 5. REST API Documentation

### A. Model Upload API
- **Endpoint:** `POST /api/models/upload`
- **Content-Type:** `multipart/form-data` (Field: `model`)
- **Accepted Formats:** `.glb`, `.gltf` (Binary GLTF up to 60MB)
- **Response (201 Created):**
```json
{
  "success": true,
  "message": "3D Model uploaded successfully",
  "data": {
    "id": "model-1735123456789",
    "name": "Modern Lounge Chair",
    "originalName": "modern_lounge_chair.glb",
    "fileName": "1735123456789-modern_lounge_chair.glb",
    "fileUrl": "/uploads/1735123456789-modern_lounge_chair.glb",
    "fileSize": 3481200,
    "format": "glb",
    "isPreset": false,
    "createdAt": "2026-12-25T12:00:00.000Z"
  }
}
```

### B. Fetch Models API
- **Endpoint:** `GET /api/models`
- **Response (200 OK):**
```json
{
  "success": true,
  "data": [
    { "id": "preset-lounge-chair", "name": "Modern Ergonomic Lounge Chair", "isPreset": true, ... },
    { "id": "preset-cyber-drone", "name": "AeroStrike Inspection Drone", "isPreset": true, ... },
    { "id": "model-1735123456789", "name": "Custom Uploaded Model", "isPreset": false, ... }
  ],
  "total": 3
}
```

### C. Save Viewer Settings API
- **Endpoint:** `POST /api/settings`
- **Payload:**
```json
{
  "title": "Executive Dark Studio",
  "modelId": "preset-lounge-chair",
  "modelUrl": "procedural://chair",
  "modelName": "Modern Ergonomic Lounge Chair",
  "backgroundColor": "#0a0d14",
  "wireframe": false,
  "autoRotate": true,
  "autoRotateSpeed": 1.0,
  "environmentPreset": "studio",
  "environmentIntensity": 1.2,
  "ambientLightIntensity": 0.8,
  "directionalLightIntensity": 2.0,
  "directionalLightColor": "#ffffff",
  "materialSettings": {
    "color": "#2a3b5c",
    "roughness": 0.25,
    "metalness": 0.35,
    "clearcoat": 0.2,
    "texturePreset": "carbon"
  },
  "annotations": [
    {
      "id": "hotspot-1",
      "title": "Ergonomic Lumbar Support",
      "description": "Dual-curved contour for lumbar posture alignment.",
      "position": { "x": 0, "y": 0.45, "z": 0.1 }
    }
  ]
}
```

### D. Fetch Viewer Settings API
- **Endpoint:** `GET /api/settings`
- **Response (200 OK):** Returns array of saved configurations from MongoDB.

---

## 6. Deployment Instructions

### Local Development:
```bash
# 1. Clone repository
git clone <your-github-repo-link>
cd 3d-product-studio

# 2. Install dependencies
npm install

# 3. Start development server (Port 3000)
npm run dev

# 4. Open in browser
http://localhost:3000
```

### Production Deployment (Render / Vercel / Railway):
1. **Build Command:** `npm run build`
2. **Start Command:** `node server.ts` (or `npm start`)
3. **Environment Variables:**
   - `PORT=3000` (or system injected port)
   - `MONGODB_URI=mongodb+srv://<username>:<password>@cluster0.mongodb.net/product_studio` (Optional: if omitted, automatic persistent local storage is used)

---

## 7. Assessment Verification Checklist

- [x] **A. 3D Viewer (Mandatory)**: GLB/GLTF loaded via Three.js, OrbitControls (Rotate, Zoom, Pan), 3-point studio lighting setup (Ambient + Directional).
- [x] **B. UI Controls (Mandatory)**: Upload local .glb file, Background Color Picker, Toggle Wireframe Mode.
- [x] **C. Optional Enhancements (Bonus)**: Change materials/textures (roughness, metalness, clearcoat, procedural maps), HDRI environment presets, 3D interactive Hotspots/Annotations with camera focus, 4K Snapshot download.
- [x] **2. Backend (Node.js + Express + MongoDB)**:
  - Model Upload API (`POST /api/models/upload`)
  - Save Viewer Settings API (`POST /api/settings`)
  - Fetch Viewer Settings API (`GET /api/settings`)
- [x] **4. Documentation (Mandatory)**: Architecture diagram, Tech stack matrix, Important decisions, Folder structure, Deployment instructions, and 1-Click PDF export.
