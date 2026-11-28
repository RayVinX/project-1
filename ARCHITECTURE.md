# SAWN (`صَوْن`) — Multi-Page 3D WebGL & Motion Architecture Specification (`ARCHITECTURE.md`)

> **Brand Lock Invariant:** `--accent: #D6B27C` (`rgb(214, 178, 124)` / normalized GLSL `vec3(0.8392, 0.6980, 0.4863)` / `oklch(0.778 0.084 74.5)`) across all CSS tokens, WebGL materials, lights, and custom GLSL shader uniforms (`uAccent`).
> **Bilingual Parity Invariant:** Seamless runtime switching between English (`lang="en"`, `dir="ltr"`) and Arabic (`lang="ar"`, `dir="rtl"`) without unmounting the persistent React Three Fiber `<Canvas>` or losing scroll/camera state.

---

## 1. Exact Vite + React + TypeScript + R3F Folder Structure

To guarantee zero merge conflicts across Phase 3 parallel worktrees (`wt-vibe-pages`, `wt-claude-3d`, `wt-gpt-micro`), every file in the codebase adheres to the following strict ownership boundaries and export contracts:

```text
/home/antigravity/RayVinX/project-1/
├── BRAND_LOCK.json                          # Immutable brand identity, color tokens & SHA-256 asset hashes
├── ROUTES_MAP.md                            # Complete EN/AR copy & route breakdown across 5 routes + detail pages
├── ARCHITECTURE.md                          # (This document) Strict TS interfaces, R3F camera rig, GSAP & GLSL specs
├── DESIGN_SYSTEM.md                         # Editorial grids, fluid typography, RTL rules & WCAG AA contrast
├── index.html                               # Vite entry shell with Google Fonts & root mount points
├── package.json                             # Vite, React 18, Three.js, @react-three/fiber, @react-three/drei, gsap, lenis, zustand
├── tsconfig.json                            # Strict TypeScript configuration
├── vite.config.ts                           # Vite bundler configuration with public asset aliasing
├── public/
│   └── assets/
│       └── img/
│           ├── sawn-mark.png                # 320x312 RGBA centerpiece emblem (SHA256: d633e17c...)
│           ├── sawn-logo.png                # 640x248 RGBA HUD lockup (SHA256: b5adba75...)
│           └── sawn-logo-full.png           # 1100x437 RGBA hero plate (SHA256: c390472a...)
└── src/
    ├── main.tsx                             # React DOM root mount, RouterProvider & Lenis smooth scroll bootstrap
    ├── App.tsx                              # Persistent shell: <PersistentCanvas />, <CornerHud />, <IndexOverlay />, <CustomCursor />, <Outlet />
    ├── styles/
    │   └── globals.css                      # CSS custom properties (--accent: #D6B27C), editorial grid, RTL logical rules
    ├── types/
    │   └── architecture.ts                  # Shared strict TypeScript contracts for all worktrees (NO worktree drift)
    ├── data/
    │   └── i18n.ts                          # Typed bilingual dictionary (EN/AR), 4 Practices, 14 Disciplines, 3 Pathways, 4 Engagement Models
    ├── store/
    │   └── useSceneStore.ts                 # Zustand global reactive store bridging DOM routes/scroll/cursor with R3F Canvas
    ├── hooks/
    │   ├── usePerformanceGuard.ts           # [wt-gpt-micro] FPS monitor, DPR scaling, tab visibility pause & reduced-motion fallback
    │   └── useScrollVelocity.ts             # [wt-gpt-micro] Lenis + GSAP ScrollTrigger velocity & normalized progress tracker
    ├── canvas/
    │   ├── PersistentCanvas.tsx             # [wt-claude-3d] Never-unmounting R3F <Canvas> wrapper, lighting & performance adaptive DPR
    │   ├── CameraRig.tsx                    # [wt-claude-3d] Route-aware camera interpolation, pointer parallax & scrub offset rig
    │   ├── BrandLogo3D.tsx                  # [wt-claude-3d] Extruded brushed-metal & frosted-glass 3D SAWN emblem using sawn-mark.png
    │   ├── RouteTransitionCurtain.tsx       # [wt-claude-3d] Full-viewport WebGL shader curtain wiping across route transitions
    │   ├── shaders/
    │   │   └── accentShaders.ts             # [wt-claude-3d] Shared GLSL vertex/fragment shaders with uAccent = vec3(0.8392, 0.6980, 0.4863)
    │   └── scenes/
    │       ├── KineticStageScene.tsx        # [wt-claude-3d] Route `/` 3D scene: <BrandLogo3D /> orbit, architectural rings & values halo
    │       ├── CurvedGalleryScene.tsx       # [wt-claude-3d] Route `/work` & `/work/:slug` 3D curved ribbon + geometric practice studies
    │       ├── XRayBlueprintScene.tsx       # [wt-claude-3d] Route `/craft` 3D split-screen X-ray peel monolith driven by uCutLine
    │       ├── PhysicsSandboxScene.tsx      # [wt-gpt-micro] Route `/lab` cursor-magnetic 3D artifacts for 3 Pathways & 4 Engagement Models
    │       └── SignalBeaconScene.tsx        # [wt-claude-3d] Route `/contact` live GLSL wireframe signal sphere & shockwave ripple terrain
    ├── components/
    │   ├── CornerHud.tsx                    # [wt-vibe-pages] Persistent 16px architectural frame, sawn-logo.png, route nav, EN/AR toggle
    │   ├── IndexOverlay.tsx                 # [wt-vibe-pages] Full-screen Index [ + ] drawer covering all 4 Practices & 14 Disciplines
    │   └── CustomCursor.tsx                 # [wt-gpt-micro] Magnetic dual-ring cursor with bilingual contextual verbs & coordinates
    └── pages/
        ├── HomePage.tsx                     # [wt-vibe-pages] Route `/`: Pinned scroll-scrubbed hero, Who We Are, 3 Pillars, Values marquee
        ├── WorkPage.tsx                     # [wt-vibe-pages] Route `/work`: 4 Practices & 14 Disciplines filterable depth gallery
        ├── WorkDetailPage.tsx               # [wt-vibe-pages] Route `/work/:slug`: Deep-dive practice & discipline breakdown + SVG/3D study
        ├── CraftPage.tsx                    # [wt-vibe-pages] Route `/craft`: Interactive X-Ray slider + 4 Methodology phases + Manifesto
        ├── LabPage.tsx                      # [wt-vibe-pages] Route `/lab`: Interactive 3 Client Pathways & 4 Engagement Models inspector
        └── ContactPage.tsx                  # [wt-vibe-pages] Route `/contact`: Signal terminal, onboarding steps, direct phone copy & scope builder
```

---

## 2. Strict TypeScript Interface Contracts (`src/types/architecture.ts`)

All three parallel worktrees (`wt-vibe-pages`, `wt-claude-3d`, `wt-gpt-micro`) MUST import shared types exclusively from `src/types/architecture.ts`.

```typescript
// src/types/architecture.ts

export type Language = 'en' | 'ar';
export type Direction = 'ltr' | 'rtl';

export type RoutePath =
  | '/'
  | '/work'
  | '/work/:slug'
  | '/craft'
  | '/lab'
  | '/contact';

export type PracticeSlug = 'create' | 'optimize' | 'brand' | 'structure';
export type BespokeStudyId = 'genesis' | 'convergence' | 'signature' | 'framework';
export type CursorMode = 'default' | 'hover' | 'view' | 'drag' | 'xray' | 'copy';
export type PerformanceTier = 'high' | 'medium' | 'low' | 'reduced-motion';

export interface Vec3Tuple {
  readonly 0: number;
  readonly 1: number;
  readonly 2: number;
}

export interface CameraKeyframe {
  position: [number, number, number];
  lookAt: [number, number, number];
  fov: number;
  damping: number;
  parallaxStrength: number;
}

export interface DisciplineItem {
  id: string;               // e.g. "01" .. "14"
  indexLabel: string;       // e.g. "01 / 14"
  slug: string;             // e.g. "business-creation-a-to-z"
  practiceSlug: PracticeSlug;
  title: Record<Language, string>;
  summary: Record<Language, string>;
  deliverables: Record<Language, string[]>;
}

export interface PracticeCluster {
  id: string;               // "01" | "02" | "03" | "04"
  slug: PracticeSlug;       // "create" | "optimize" | "brand" | "structure"
  figureId: BespokeStudyId; // "genesis" | "convergence" | "signature" | "framework"
  figureCaption: Record<Language, string>;
  shortName: Record<Language, string>;
  title: Record<Language, string>;
  subtitle: Record<Language, string>;
  description: Record<Language, string>;
  disciplines: DisciplineItem[];
}

export interface ClientPathway {
  id: 'P-01' | 'P-02' | 'P-03';
  slug: 'launch' | 'transform' | 'accelerate';
  glyph: 'pyramid' | 'rings' | 'chevron';
  numberLabel: string;      // "P—01" | "P—02" | "P—03"
  title: Record<Language, string>;
  description: Record<Language, string>;
  recommendedPractices: PracticeSlug[];
}

export interface EngagementModel {
  code: 'A' | 'B' | 'C' | '—';
  slug: 'advisory' | 'supervision' | 'execution' | 'commercial';
  title: Record<Language, string>;
  description: Record<Language, string>;
}

export interface MethodologyStep {
  number: '01' | '02' | '03' | '04';
  word: Record<Language, string>;
  description: Record<Language, string>;
  scrubRange: [number, number]; // e.g. [0.0, 0.25]
}

export interface BrandAccentShaderUniforms {
  uAccent: { value: [number, number, number] }; // Fixed: [0.8392, 0.6980, 0.4863] (#D6B27C)
  uTime: { value: number };
  uScrollProgress: { value: number };           // Normalized [0..1]
  uVelocity: { value: number };                 // Signed scroll velocity [-1..1]
  uPointer: { value: [number, number] };        // Normalized NDC pointer [-1..1, -1..1]
  uCutLine: { value: number };                  // Normalized X-ray cut plane [0..1]
  uTransitionProgress: { value: number };       // Route transition curtain [0..1]
}

export interface SceneStoreState {
  // Localization & Navigation
  lang: Language;
  dir: Direction;
  activeRoute: RoutePath;
  activePracticeSlug: PracticeSlug | null;
  activeFilterPractice: PracticeSlug | 'all';
  isIndexOpen: boolean;

  // Scroll & Motion Telemetry
  scrollProgress: number;       // 0.0 -> 1.0 within active route
  scrollVelocity: number;       // Normalized velocity (-1.0 -> 1.0)
  pointerNDC: [number, number]; // [-1..1, -1..1]
  xrayCutLine: number;          // 0.0 -> 1.0 for /craft X-ray peel (scroll + drag override)
  activeLabArtifactId: string | null; // Selected pathway/model in /lab
  beaconRippleTimestamp: number;      // Triggers radial shockwave on /contact

  // Transition & Cursor State
  isTransitioning: boolean;
  transitionProgress: number;   // 0.0 -> 1.0
  cursorMode: CursorMode;
  cursorLabel: string;

  // Performance Guard Telemetry
  performanceTier: PerformanceTier;
  dpr: [number, number];
  isTabVisible: boolean;
  prefersReducedMotion: boolean;

  // Actions
  setLanguage: (lang: Language) => void;
  toggleLanguage: () => void;
  setActiveRoute: (route: RoutePath, practiceSlug?: PracticeSlug | null) => void;
  setActiveFilterPractice: (filter: PracticeSlug | 'all') => void;
  setIndexOpen: (open: boolean) => void;
  setScrollTelemetry: (progress: number, velocity: number) => void;
  setPointerNDC: (x: number, y: number) => void;
  setXrayCutLine: (cut: number) => void;
  setActiveLabArtifactId: (id: string | null) => void;
  triggerBeaconRipple: () => void;
  setTransitionState: (isTransitioning: boolean, progress?: number) => void;
  setCursor: (mode: CursorMode, label?: string) => void;
  setPerformanceState: (partial: Partial<Pick<SceneStoreState, 'performanceTier' | 'dpr' | 'isTabVisible' | 'prefersReducedMotion'>>) => void;
}
```

---

## 3. Persistent `<Canvas>` Route-Aware Camera Rig Specification (`src/canvas/CameraRig.tsx`)

The single `<PersistentCanvas />` mounts once inside `src/App.tsx` at `z-index: 1` behind the semantic HTML `<main>` layer (`z-index: 10`). On route changes or scroll progress updates, `<CameraRig />` smoothly interpolates camera `position`, `lookAt` target, and `fov` using frame-rate independent exponential damping (`THREE.MathUtils.damp`).

### 3.1 Base Camera Keyframes per Route (`scrollProgress = 0.0`)

| Route | Active 3D Scene Component | Base Camera Position `[x, y, z]` | Base Target `lookAt [x, y, z]` | FOV (deg) | Damping (`lambda`) | Pointer Parallax Amplitude `[dx, dy]` |
| :--- | :--- | :--- | :--- | :---: | :---: | :---: |
| **`/`** (Home: Kinetic Stage) | `<KineticStageScene />` | `[0.0, 0.15, 6.20]` | `[0.0, 0.0, 0.0]` | `42` | `4.5` | `[0.35, 0.22]` |
| **`/work`** (Curved Depth Gallery) | `<CurvedGalleryScene />` | `[0.0, 0.40, 8.80]` | `[0.0, -0.10, -2.50]` | `48` | `5.0` | `[0.55, 0.30]` |
| **`/work/:slug`** (Practice Deep-Dive) | `<CurvedGalleryScene />` (Focused) | `[1.65, 0.25, 4.40]` *(LTR)* / `[-1.65, 0.25, 4.40]` *(RTL)* | `[0.0, 0.05, 0.0]` | `38` | `5.5` | `[0.25, 0.18]` |
| **`/craft`** (X-Ray Blueprint) | `<XRayBlueprintScene />` | `[0.0, 0.20, 5.60]` | `[0.0, 0.0, 0.0]` | `40` | `6.0` | `[0.28, 0.20]` |
| **`/lab`** (Physics Sandbox) | `<PhysicsSandboxScene />` | `[0.0, 1.10, 7.40]` | `[0.0, -0.15, 0.0]` | `45` | `4.8` | `[0.45, 0.35]` |
| **`/contact`** (Signal Beacon) | `<SignalBeaconScene />` | `[0.0, 1.35, 6.00]` | `[0.0, -0.35, 0.0]` | `44` | `4.2` | `[0.30, 0.20]` |

*Note on RTL Camera Symmetry:* When `dir === 'rtl'`, asymmetrical horizontal camera offsets (such as `/work/:slug` where the 3D sculpture sits opposite the editorial copy column) automatically mirror their X coordinate (`position.x * -1`) so the 3D sculpture never collides with Arabic right-aligned typography.

---

## 4. GSAP ScrollTrigger Scrub Milestones (`0% → 100%`) per Route

Each route normalizes its scroll container height into `scrollProgress ∈ [0.0, 1.0]` inside `useSceneStore`. Both DOM choreographies and 3D R3F scene animations read from these exact milestone windows:

### 4.1 Route `/`: The Kinetic Stage (`<HomePage />` + `<KineticStageScene />`)
* **`0% – 25%` (`0.00 – 0.25`) — Hero Emblem Emergence:**
  * `<BrandLogo3D />` rotates gently from `[0.18, -0.35, 0.0]` to `[0.0, 0.0, 0.0]` while brushed-gold rim light (`#D6B27C`) sweeps across the beveled edges.
  * Camera Z glides from `6.20` to `5.10`.
  * DOM: Hero meta bar (`hero.m1`, `hero.m2`, `hero.m3`) and display headline (`hero.title`) perform staggered masked line reveals.
* **`25% – 60%` (`0.25 – 0.60`) — Architectural Explosion & Three Pillars (`Who We Are`):**
  * `<BrandLogo3D />` splits along its Z-axis into 3 concentric architectural rings (`Vision`, `Mission`, `Why SAWN`) with frosted-glass depth plates separating by `Δz = 1.4` units.
  * Camera orbits slightly (`x: 0.0 → 0.85` in LTR, `-0.85` in RTL; `z: 5.10 → 5.75`) to frame the 3 pillars (`about.vH`, `about.mH`, `about.wH`).
* **`60% – 85%` (`0.60 – 0.85`) — Kinetic Values Halo (`Trust · Clarity · Accountability · Innovation`):**
  * The concentric rings tilt `28°` on the X-axis into an orbital halo pulsing with `uAccent` shader waves synced to the bilingual marquee (`MARQUEE.en` / `MARQUEE.ar`).
* **`85% – 100%` (`0.85 – 1.00`) — Portal Zoom toward `/work`:**
  * Camera dives through the center aperture of `<BrandLogo3D />` (`z: 5.75 → 2.15`, `fov: 42 → 54`), pre-aligning the WebGL depth field for the `/work` gallery transition.

### 4.2 Route `/work`: Curved 3D Depth Gallery (`<WorkPage />` + `<CurvedGalleryScene />`)
* **`0% – 15%` (`0.00 – 0.15`) — Ecosystem Overview & Practice Filter Lock:**
  * Camera descends from `y = 0.80, z = 9.40` to `y = 0.40, z = 8.80`, revealing the helical ribbon of 4 Practice clusters and 14 Discipline monolith cards.
* **`15% – 40%` (`0.15 – 0.40`) — Practice 01 (`Create` / `Genesis`) & Practice 02 (`Optimize` / `Convergence`):**
  * Ribbon rotates `-90°` along its helical spine; cards `01 / 14` through `06 / 14` pass through the focal plane (`z = 2.5`) with velocity-driven vertex bend (`uVelocity`).
* **`40% – 75%` (`0.40 – 0.75`) — Practice 03 (`Brand` / `Signature`) & Practice 04 (`Structure` / `Framework`):**
  * Ribbon rotates from `-90°` to `-225°`; cards `07 / 14` through `14 / 14` illuminate sequentially with `#D6B27C` edge highlights as their corresponding DOM cards enter viewport center.
* **`75% – 100%` (`0.75 – 1.00`) — Ecosystem Convergence:**
  * All 4 geometric practice sculptures (`genesis`, `convergence`, `signature`, `framework`) align in a unified horizontal constellation ready for deep-dive selection.

### 4.3 Route `/work/:slug`: Practice Deep-Dive (`<WorkDetailPage />` + `<CurvedGalleryScene />`)
* **`0% – 30%` (`0.00 – 0.30`) — Signature Sculpture Hero Study:**
  * The selected Practice's 3D geometric study (`genesis`, `convergence`, `signature`, or `framework`) scales to `1.45x` with dual wireframe + brushed-gold solid inner core.
* **`30% – 80%` (`0.30 – 0.80`) — Discipline Node Inspection:**
  * As the user scrolls through each connected Discipline (`2` to `5` disciplines depending on Practice), the 3D sculpture rotates `72°` per discipline and highlights the active node vertex in `#D6B27C`.
* **`80% – 100%` (`0.80 – 1.00`) — Next Practice Portal Preview:**
  * Camera pulls back `Δz = +1.2` and pre-renders the adjacent Practice's geometric wireframe ghost.

### 4.4 Route `/craft`: Interactive X-Ray Blueprint (`<CraftPage />` + `<XRayBlueprintScene />`)
* **`0% – 25%` (`0.00 – 0.25`) — Phase 01: `Diagnose.` (`تشخيص.`):**
  * `uCutLine` sweeps from `0.00 → 0.28`. The exterior obsidian shell (`#050507`) peels back across the top quadrant to reveal the glowing `--accent` (`#D6B27C`) diagnostic wireframe lattice.
* **`25% – 50%` (`0.25 – 0.50`) — Phase 02: `Design.` (`تصميم.`):**
  * `uCutLine` sweeps from `0.28 → 0.54`. Architectural blueprint planes and coordinate grid ticks emerge inside the monolith core; camera orbits `18°` around Y.
* **`50% – 75%` (`0.50 – 0.75`) — Phase 03: `Execute.` (`تنفيذ.`):**
  * `uCutLine` sweeps from `0.54 → 0.78`. Internal volumetric point-cloud nodes pulse along axial conduits representing operational delivery.
* **`75% – 100%` (`0.75 – 1.00`) — Phase 04: `Measure.` (`قياس.`) & Kinetic Manifesto:**
  * `uCutLine` completes `0.78 → 1.00` (or responds directly to interactive pointer drag override on the X-ray divider handle). Full 3-layer composite (obsidian shell + `#D6B27C` wireframe + volumetric core) illuminates while manifesto words light up 1-by-1.

### 4.5 Route `/lab`: Tactile Physics Sandbox (`<LabPage />` + `<PhysicsSandboxScene />`)
* **`0% – 45%` (`0.00 – 0.45`) — Three Client Pathways Chamber (`P—01 Launch`, `P—02 Transform`, `P—03 Accelerate`):**
  * Three distinct 3D physical artifacts (Pyramid Apex, Intersecting Rings, Triple Chevron) float in deterministic zero-gravity spring-physics equilibrium, reacting to cursor magnetic attraction/repulsion.
* **`45% – 100%` (`0.45 – 1.00`) — Four Engagement Models Matrix (`A`, `B`, `C`, `—`):**
  * Camera tilts down `Δy = -0.55` as four precision-machined brushed-gold & obsidian interlocking blocks orbit the central core, snapping into inspection focus when clicked or scrolled into active range.

### 4.6 Route `/contact`: Signal Beacon Terminal (`<ContactPage />` + `<SignalBeaconScene />`)
* **`0% – 50%` (`0.00 – 0.50`) — Wireframe Signal Sphere & Onboarding Steps (`01`, `02`, `03`):**
  * Undulating GLSL coordinate terrain and geodesic wireframe beacon sphere pulse at `0.6 Hz` in `#D6B27C`.
* **`50% – 100%` (`0.50 – 1.00`) — Direct Lines & Interactive Scope Terminal:**
  * Camera glides closer to the beacon (`z: 6.00 → 4.65`). Clicking phone copy chips (`00964 772 222 2222`, `00964 782 222 2222`) or selecting scope buttons triggers `triggerBeaconRipple()`, dispatching a high-amplitude radial shader wave across the terrain.

---

## 5. `<BrandLogo3D />` Extrusion & Custom GLSL Shader Specification (`src/canvas/BrandLogo3D.tsx`)

### 5.1 Asset Integrity & Geometry Construction
* **Source Texture:** `/assets/img/sawn-mark.png` (`320 × 312` 8-bit RGBA, SHA-256: `d633e17c886acf7955746635e0f1115f4ddea61258e83bc124c42ae086003132`).
* **3D Multi-Layer Extrusion Architecture:**
  1. **Core Extruded Medallion & Emblem Relief:**
     * A precision-beveled octagram / architectural medallion base (`THREE.CylinderGeometry` & `THREE.ExtrudeGeometry` bevel segments: `5`, bevel thickness: `0.06`, depth: `0.28`) paired with a layered alpha-displacement relief plane sampling `/assets/img/sawn-mark.png` (`alphaTest: 0.08`, anisotropic filtering `16x`).
  2. **Brushed-Metal Gold Perimeter & Relief Material (`MeshPhysicalMaterial` + Custom Shader Hook):**
     * `color`: `#D6B27C` (`new THREE.Color(0.8392, 0.6980, 0.4863)`)
     * `metalness`: `0.88`
     * `roughness`: `0.24`
     * `clearcoat`: `0.65`
     * `clearcoatRoughness`: `0.18`
     * `reflectivity`: `0.95`
  3. **Frosted-Glass Subsurface Plate (`MeshPhysicalMaterial`):**
     * Encapsulates the inner emblem plane with architectural frosted glass infused with deep heritage wine (`#22050B`) and obsidian (`#050507`) attenuation:
     * `color`: `#1A0409`
     * `transmission`: `0.82`
     * `thickness`: `0.65`
     * `roughness`: `0.16`
     * `ior`: `1.48`
     * `attenuationColor`: `#22050B`
     * `attenuationDistance`: `1.20`
  4. **Orbital `--accent` Rim Light & Fresnel Shader Shell:**
     * Surrounded by two counter-rotating hairline architectural rings (`THREE.TorusGeometry(1.85, 0.008, 16, 128)` and `THREE.TorusGeometry(2.25, 0.005, 16, 128)`) driven by the custom GLSL accent shader.

### 5.2 Custom GLSL Shader Uniforms & Implementation (`src/canvas/shaders/accentShaders.ts`)

Every custom `<shaderMaterial />` across `<BrandLogo3D />`, `<CurvedGalleryScene />`, `<XRayBlueprintScene />`, `<SignalBeaconScene />`, and `<RouteTransitionCurtain />` MUST declare the canonical uniform block below:

```glsl
// Canonical Uniforms (Locked to BRAND_LOCK.json)
uniform vec3 uAccent;              // Always vec3(0.8392, 0.6980, 0.4863) -> #D6B27C
uniform float uTime;               // Elapsed seconds
uniform float uScrollProgress;     // Normalized route scroll [0.0 .. 1.0]
uniform float uVelocity;           // Normalized scroll velocity [-1.0 .. 1.0]
uniform vec2 uPointer;             // Normalized pointer coordinates [-1.0 .. 1.0]
uniform float uCutLine;            // X-ray blueprint peel threshold [0.0 .. 1.0]
uniform float uTransitionProgress; // Route curtain wipe progress [0.0 .. 1.0]
```

#### Reference Fragment Shader Pattern (Fresnel Gold Rim + X-Ray Cut Plane + Velocity Scanline):
```glsl
varying vec2 vUv;
varying vec3 vNormal;
varying vec3 vWorldPosition;

uniform vec3 uAccent;
uniform float uTime;
uniform float uScrollProgress;
uniform float uVelocity;
uniform vec2 uPointer;
uniform float uCutLine;

void main() {
  vec3 obsidian = vec3(0.0196, 0.0196, 0.0275);     // #050507
  vec3 heritageWine = vec3(0.1333, 0.0196, 0.0431); // #22050B

  // View-dependent Fresnel rim in locked #D6B27C (uAccent)
  vec3 viewDir = normalize(cameraPosition - vWorldPosition);
  float fresnel = pow(1.0 - max(dot(normalize(vNormal), viewDir), 0.0), 2.6);

  // Subtle architectural blueprint grid & scanline shimmer
  float gridX = smoothstep(0.96, 1.0, cos(vUv.x * 64.0));
  float gridY = smoothstep(0.96, 1.0, cos(vUv.y * 64.0));
  float grid = max(gridX, gridY) * 0.35;

  // Pointer proximity glow
  float pointerDist = length(vUv * 2.0 - 1.0 - uPointer);
  float pointerGlow = exp(-pointerDist * 3.2) * 0.45;

  // X-Ray cut line energy edge (used in /craft and emblem scan)
  float cutDelta = abs(vUv.x - uCutLine);
  float cutLaser = smoothstep(0.025, 0.0, cutDelta);

  // Combine obsidian base, heritage wine depth, and #D6B27C accent illumination
  vec3 baseColor = mix(obsidian, heritageWine, 0.35 + 0.25 * sin(uTime * 0.6 + vUv.y * 3.14159));
  vec3 accentLayer = uAccent * (fresnel * 1.15 + grid + pointerGlow + cutLaser * 1.8 + abs(uVelocity) * 0.35);

  vec3 finalColor = baseColor + accentLayer;
  float alpha = clamp(0.82 + fresnel * 0.18 + cutLaser, 0.0, 1.0);

  gl_FragColor = vec4(finalColor, alpha);
}
```

---

## 6. Performance Guard & Accessibility Fallback Contract (`src/hooks/usePerformanceGuard.ts`)

1. **Adaptive DPR & Frame Budget:**
   * Default DPR is clamped to `[1, 2]`.
   * Rolling 60-frame FPS sampler: if average FPS drops below `42 FPS` for more than `90` consecutive frames, `performanceTier` downgrades from `'high'` to `'medium'` (DPR clamped to `[1, 1.25]`, particle counts halved) or `'low'` (DPR `[1, 1]`, post-processing bloom bypassed).
2. **Background Tab Hibernation:**
   * Listens to `document.addEventListener('visibilitychange', ...)`. When `document.hidden === true`, `isTabVisible` becomes `false` and the R3F `<Canvas frameloop>` switches to `'demand'` / pauses shader clock delta accumulation to guarantee `0%` background GPU drain.
3. **`prefers-reduced-motion: reduce` Parity:**
   * When `(prefers-reduced-motion: reduce)` matches, `prefersReducedMotion` is set to `true`. Camera transitions snap cleanly with gentle opacity fades, velocity vertex distortion (`uVelocity`) locks to `0.0`, and auto-rotating sculptures settle into static architectural equilibrium while keeping 100% of interactive routes, X-ray inspection, and bilingual content accessible.
