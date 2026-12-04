# SAWN (`صَوْن`) — Phase 5 (`P5.1`) Cross-Model Brand, Architecture & Chunking Audit Report

**Audit Target:** `/home/antigravity/RayVinX/project-1`  
**Branch:** `overhaul/main` (Merged Base Commit: `d3e7f174abc4663bdc5f91dd4ed9fb713e6d8751`)  
**Auditor:** `claude-3d-architect`  
**Specifications Verified Against:** `BRAND_LOCK.json`, `ROUTES_MAP.md`, `ARCHITECTURE.md`  
**Overall Audit Verdict:** **PASS (100% Brand Lock, Asset SHA-256, Bilingual EN/AR Parity, Persistent 3D WebGL Architecture & Zero-Warning Code-Split Build Verified)**

---

## 1. Brand Accent & Color System Verification (`BRAND_LOCK.json` §`colorSystem`)

| Invariant / Token | Locked Specification (`BRAND_LOCK.json`) | Verified Implementation Location | Status |
| :--- | :--- | :--- | :---: |
| **Primary Brand Accent Hex** | `--accent: #D6B27C` (`--gold: var(--accent)`) | `src/styles/globals.css` (`:root` L8–9), `src/data/i18n.ts` (`BRAND_ACCENT_HEX = '#D6B27C'`) | **PASS** |
| **Normalized GLSL Uniform (`uAccent`)** | `vec3(0.8392, 0.6980, 0.4863)` (`rgb(214, 178, 124)`) | `src/data/i18n.ts` (`BRAND_ACCENT_RGB_NORMALIZED = [0.8392, 0.6980, 0.4863]`), `src/canvas/shaders/accentShaders.ts` (`createBrandAccentUniforms()`) | **PASS** |
| **Obsidian & Heritage Wine Surfaces** | `#050507` (`vec3(0.0196, 0.0196, 0.0275)`), `#22050B` (`vec3(0.1333, 0.0196, 0.0431)`), `#3E0B17`, `#1A0409`, `#F3ECE2`, `#AD8E94` | `src/styles/globals.css` (`:root` L10–22) & all 5 fragment shaders in `src/canvas/shaders/accentShaders.ts` | **PASS** |
| **`<BrandLogo3D />` Materials & Shaders** | `color={BRAND_ACCENT_HEX}` (`#D6B27C`), `metalness={0.88}`, `roughness={0.24}`, `clearcoat={0.65}`, frosted-glass subsurface `#1A0409` / `#22050B` + `ACCENT_FRAGMENT_SHADER` | `src/canvas/BrandLogo3D.tsx` (L249–385) | **PASS** |
| **Scene 1: `<KineticStageScene />` (`/`)** | `BRAND_ACCENT_HEX` + `ACCENT_VERTEX_SHADER` / `ACCENT_FRAGMENT_SHADER` (`uAccent`) on 3 Pillars (`Vision`, `Mission`, `Why SAWN`), orbital Values Halo, and 180-particle dust field | `src/canvas/scenes/KineticStageScene.tsx` (L44–324) | **PASS** |
| **Scene 2: `<CurvedGalleryScene />` (`/work`, `/work/:slug`)** | `RIBBON_CARD_VERTEX_SHADER` / `RIBBON_CARD_FRAGMENT_SHADER` (`uAccent` chromatic border + velocity bend) across 14 discipline monoliths + 4 bespoke 3D sculptures (`genesis`, `convergence`, `signature`, `framework`) | `src/canvas/scenes/CurvedGalleryScene.tsx` (L38–745) | **PASS** |
| **Scene 3: `<XRayBlueprintScene />` (`/craft`)** | `XRAY_VERTEX_SHADER` / `XRAY_FRAGMENT_SHADER` (`uAccent` laser scan plane along `uCutLine`, blueprint wireframe grid, and 420-node volumetric point-cloud core + 4 diagnostic methodology nodes) | `src/canvas/scenes/XRayBlueprintScene.tsx` (L44–343) | **PASS** |
| **Scene 4: `<PhysicsSandboxScene />` (`/lab`)** | `BRAND_ACCENT_HEX` & `BRAND_ACCENT_RGB_NORMALIZED` (`uAccent`) across 7 cursor-magnetic physical artifacts (`P-01`, `P-02`, `P-03`, `A`, `B`, `C`, `—`) and harmonic chamber floor shader | `src/canvas/scenes/PhysicsSandboxScene.tsx` (L205–814) | **PASS** |
| **Scene 5: `<SignalBeaconScene />` (`/contact`)** | `BEACON_TERRAIN_VERTEX_SHADER` / `BEACON_TERRAIN_FRAGMENT_SHADER` + `ACCENT_FRAGMENT_SHADER` (`uAccent` 0.6 Hz geodesic wireframe sphere and radial shockwave terrain) | `src/canvas/scenes/SignalBeaconScene.tsx` (L32–272) | **PASS** |

---

## 2. Logo Asset Paths & Cryptographic SHA-256 Integrity (`BRAND_LOCK.json` §`logos`)

All three PNG brand lockups in `public/assets/img/` were verified against `BRAND_LOCK.json` via `sha256sum`:

| Asset Key | Public URL Path | Dimensions & Format | Expected SHA-256 (`BRAND_LOCK.json`) | Actual Computed SHA-256 (`public/assets/img/*`) | Active Usage | Status |
| :--- | :--- | :--- | :--- | :--- | :--- | :---: |
| **`mark`** | `/assets/img/sawn-mark.png` | `320 × 312` 8-bit RGBA PNG | `d633e17c886acf7955746635e0f1115f4ddea61258e83bc124c42ae086003132` | `d633e17c886acf7955746635e0f1115f4ddea61258e83bc124c42ae086003132` | `src/canvas/BrandLogo3D.tsx` (`useTexture('/assets/img/sawn-mark.png')`, 16x anisotropic relief extrusion) | **PASS** |
| **`logo`** | `/assets/img/sawn-logo.png` | `640 × 248` 8-bit RGBA PNG | `b5adba75b7d2da98ad5d2d195d1df4f93fc8944bfb5210528abca0ec83770254` | `b5adba75b7d2da98ad5d2d195d1df4f93fc8944bfb5210528abca0ec83770254` | `src/components/CornerHud.tsx` (Persistent top-left HUD brand lockup) | **PASS** |
| **`logoFull`** | `/assets/img/sawn-logo-full.png` | `1100 × 437` 8-bit RGBA PNG | `c390472a4072f164edc95b16fa5577743afa604676b7bcd92d805cd2d307f043` | `c390472a4072f164edc95b16fa5577743afa604676b7bcd92d805cd2d307f043` | `index.html` (`<link rel="preload" as="image" href="/assets/img/sawn-logo-full.png" />` high-res hero plate asset) | **PASS** |
| **`faviconSvg`** | Data URI SVG | `64 × 64` `#050507` / `#D6B27C` | Exact inline SVG match | Exact inline SVG match in `index.html` L9 | Browser tab icon | **PASS** |

---

## 3. Bilingual `EN` / `AR` Content & Route Mapping Audit (`ROUTES_MAP.md`)

Verified 100% preservation and integration of English (`lang="en"`, `dir="ltr"`) and Arabic (`lang="ar"`, `dir="rtl"`) copy in `src/data/i18n.ts` and across all 6 route views:

1. **4 Flagship Practices & 14 Connected Disciplines (`PRACTICES` & `ALL_DISCIPLINES` in `src/data/i18n.ts`, rendered in `/`, `/work`, `/work/:slug`, and `<IndexOverlay />`):**
   - **Practice `01` — Create from idea (`التأسيس من الفكرة`, Fig: `Genesis` / `النشأة`, `/work/create`):**
     - `01 / 14`: Business Creation — A to Z (`تأسيس المشاريع من الصفر`) + 4 bilingual deliverables.
     - `02 / 14`: Market Research & Feasibility (`دراسات السوق والجدوى`) + 4 bilingual deliverables.
   - **Practice `02` — Optimize performance (`التحسين الأداء`, Fig: `Convergence` / `التقارب`, `/work/optimize`):**
     - `03 / 14`: Waste Reduction & Optimization (`معالجة الهدر وتحسين الأداء`) + 4 bilingual deliverables.
     - `04 / 14`: Growth & Expansion Strategy (`استراتيجية النمو والتوسع`) + 4 bilingual deliverables.
     - `05 / 14`: Sales Performance Management (`إدارة أداء المبيعات`) + 4 bilingual deliverables.
     - `06 / 14`: SAWN Business Health Check (`الفحص الشامل للشركات`) + 4 bilingual deliverables.
   - **Practice `03` — Brand presence (`العلامة الحضور`, Fig: `Signature` / `التوقيع`, `/work/brand`):**
     - `07 / 14`: Branding & Rebranding (`الهوية وإعادة بناء العلامة`) + 4 bilingual deliverables.
     - `08 / 14`: Customer Experience (`تجربة العميل`) + 4 bilingual deliverables.
     - `09 / 14`: Digital & Cloud Solutions (`التحول الرقمي والحلول السحابية`) + 4 bilingual deliverables.
   - **Practice `04` — Structure governance (`الهيكلة الحوكمة`, Fig: `Framework` / `الإطار`, `/work/structure`):**
     - `10 / 14`: Strategy & Restructuring (`الاستراتيجية وإعادة الهيكلة`) + 4 bilingual deliverables.
     - `11 / 14`: Governance & Policies (`الحوكمة والسياسات`) + 4 bilingual deliverables.
     - `12 / 14`: Financial Advisory & Planning (`الاستشارات والتخطيط المالي`) + 4 bilingual deliverables.
     - `13 / 14`: Fractional Finance & Operations (`مدير مالي أو تشغيلي جزئي`) + 4 bilingual deliverables.
     - `14 / 14`: Human Resources & Talent (`الموارد البشرية وتطوير المواهب`) + 4 bilingual deliverables.
2. **Three Core Pillars & Values Marquee (`/` — `src/pages/HomePage.tsx`):**
   - `I. Vision` (`الرؤية`), `II. Mission` (`الرسالة`), `III. Why SAWN` (`لماذا صَوْن؟`).
   - Values Marquee (`MARQUEE`): `Trust · Clarity · Accountability · Innovation` / `الثقة · الوضوح · المسؤولية · الابتكار`.
3. **4 Execution Methodology Stages & Manifesto (`/craft` — `src/pages/CraftPage.tsx`):**
   - `01 Diagnose.` (`التشخيص.`), `02 Design.` (`التصميم.`), `03 Execute.` (`التنفيذ.`), `04 Measure.` (`القياس.`) + word-by-word highlighted bilingual manifesto (`MANIFESTO_SEGMENTS`).
4. **3 Client Pathways & 4 Engagement Models (`/lab` — `src/pages/LabPage.tsx`):**
   - Pathways (`CLIENT_PATHWAYS`): `P—01 Launch` (`إطلاق`, pyramid glyph), `P—02 Transform` (`تحوّل`, rings glyph), `P—03 Accelerate` (`تسريع`, chevron glyph).
   - Engagement Models (`ENGAGEMENT_MODELS`): `A: Advisory` (`الاستشارات`), `B: Advisory + Supervision` (`الاستشارات + الإشراف`), `C: End-to-End Execution` (`التنفيذ المتكامل`), `—: Commercial models` (`النماذج التجارية`).
5. **Direct Contact Lines & Onboarding Terminal (`/contact` — `src/pages/ContactPage.tsx`):**
   - 3 Onboarding steps (`con.next.1`–`3`), Email fallback (`Address to follow` / `يُعلَن قريباً`), and Iraqi direct phone numbers `009647722222222` (`00964 772 222 2222`, `tel:+9647722222222`) and `009647822222222` (`00964 782 222 2222`, `tel:+9647822222222`) with one-click clipboard copy and 3D radial beacon shockwave dispatch.

---

## 4. Persistent `<Canvas>`, Performance Guardrails & Bundle Optimization (`ARCHITECTURE.md`)

1. **Zero-Unmount Persistent WebGL Architecture (`src/App.tsx` & `src/canvas/PersistentCanvas.tsx`):**
   - `<PersistentCanvas />` mounts once at root shell level outside `<main id="main"><Outlet /></main>`.
   - All 5 route scenes remain mounted inside `<PersistentSceneCrossfader />` wrappers that damp opacity/scale/Z-depth and set `group.visible = false` when faded below `0.015`, guaranteeing zero WebGL context loss on route or language switches and zero draw calls for inactive scenes.
   - `<CameraRig />` smoothly damps camera position, `lookAt`, and `fov` across all 6 route keyframes with automatic RTL X-axis mirroring (`dir === 'rtl' ? -1 : 1`) on asymmetrical views (`/work/:slug`).
2. **Dynamic DPR, Tab Hibernation & Reduced-Motion Guardrails (`src/hooks/usePerformanceGuard.ts` & `src/hooks/useScrollVelocity.ts`):**
   - Hardware probe + rolling 60-frame FPS monitor dynamically scales DPR between `high` (`[1, 1.75]`), `medium` (`[1, 1.25]`), and `low` (`[1, 1]`).
   - Background tab visibility listener switches `<Canvas frameloop>` to `'demand'` and pauses RAF telemetry when `document.hidden === true`.
   - `prefers-reduced-motion: reduce` disables velocity mesh distortion (`uVelocity = 0`), bypasses custom cursor springs, and stabilizes 3D sculptures while keeping all routes and interactive inspectors 100% operable.
3. **Vite Rollup Vendor Chunk Splitting (`vite.config.ts`):**
   - Configured `build.rollupOptions.output.manualChunks` to split `three`, `r3f-drei` (`@react-three/fiber`, `@react-three/drei`), and `gsap-lenis` (`gsap`, `lenis`) into dedicated cacheable vendor bundles.
   - Verified `npm run build` (`tsc --noEmit && vite build`) completes with **0 TypeScript errors and 0 chunk size warnings**:
     - `dist/index.html`: `1.73 kB` (gzip: `0.88 kB`)
     - `dist/assets/index-Chn7qriw.css`: `15.74 kB` (gzip: `4.54 kB`)
     - `dist/assets/gsap-lenis-DPCXNAer.js`: `93.90 kB` (gzip: `34.15 kB`)
     - `dist/assets/index-Bo-yln7n.js`: `269.29 kB` (gzip: `84.16 kB`)
     - `dist/assets/r3f-drei-BOaCKIJw.js`: `275.90 kB` (gzip: `88.91 kB`)
     - `dist/assets/three-B0YBV2jV.js`: `687.49 kB` (gzip: `177.19 kB`)
