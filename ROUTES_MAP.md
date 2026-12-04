# SAWN (`صَوْن`) — Multi-Page 3D Routes & Content Mapping (`ROUTES_MAP.md`)

This document maps 100% of the existing bilingual (`EN` / `AR`) copy, 4 practices, 14 disciplines, 3 client pathways, 4 methodology steps, 4 engagement models, and contact details from `index.html` and `assets/js/i18n.js` onto the 5 dedicated multi-page routes (plus dynamic detail pages).

---

## Global Persistent Shell (All Routes)

* **Persistent 3D WebGL `<Canvas>`:** Never unmounts across route transitions. Houses the unified route-aware camera rig, ambient `--accent` (`#D6B27C`) lighting, postprocessing / bloom / chromatic aberration effects, and the WebGL shader curtain transition.
* **Corner HUD & Architectural Frame:**
  * Top-left: `assets/img/sawn-logo.png` (`SAWN — صَوْن`) link to `/`.
  * Top-center / nav bar: Multi-page route links (`/`, `/work`, `/craft`, `/lab`, `/contact`) + full-screen `Index [ + ]` overlay drawer.
  * Top-right: Bilingual toggle (`EN` / `عربي`) switching `dir="ltr"` and `dir="rtl"` seamlessly without losing route state or WebGL context.
  * Bottom corners: Active route chapter indicator (`01 / 05 — Overview`) and scroll progress bar.
  * Architectural 16px border frame with `--accent` (`#D6B27C`) corner ticks and subtle film grain.

---

## Route 1: `/` — The Kinetic Stage (Home & Overview)

### 3D & Motion Experience
* **Pinned Apple.com-style scroll-scrubbed hero:** The exact SAWN emblem (`assets/img/sawn-mark.png` & `assets/img/sawn-logo-full.png`) extrudes into a brushed-metal and frosted-glass 3D centerpiece (`<BrandLogo3D />`) lit by `--accent` (`#D6B27C`) rim lights against `#050507` obsidian dark infused with deep heritage wine (`#22050B`) subsurface reflections.
* **Choreographed Z-depth scrub (`0% → 100%`):**
  * `0%–25%`: Hero lockup & brushed-gold emblem orbit; editorial headline masked line reveal.
  * `25%–60%`: Secondary 3D architectural rings and glass plates explode in Z-depth alongside the strategic partner statement (`Who we are`) and the 3 pillars (`I. Vision`, `II. Mission`, `III. Why SAWN`).
  * `60%–85%`: Kinetic values ring (`Trust · Clarity · Accountability · Innovation` / `الثقة · الوضوح · المسؤولية · الابتكار`).
  * `85%–100%`: Portal zoom transition leading directly into `/work` (Practice Ecosystem).

### Mapped Content & i18n Keys
* **Hero Meta:** `hero.m1` (`(Est.) Business Advisory & Development`), `hero.m2` (`صَوْن Ṣawn — to safeguard, to preserve`), `hero.m3` (`Launch — Transform — Accelerate`).
* **Hero Title & Lede:** `hero.title` (`One partner. Complete business solutions.`), `hero.lede`, `hero.scroll`.
* **Overview (`01.1 — Who we are`):** `about.label`, `about.note`, `about.statement`.
* **Three Core Pillars:**
  * `I. Vision` (`about.vH`, `about.vP`)
  * `II. Mission` (`about.mH`, `about.mP`)
  * `III. Why SAWN` (`about.wH`, `about.wP`)
* **Values Marquee:** `MARQUEE.en` / `MARQUEE.ar` (`Trust`, `Clarity`, `Accountability`, `Innovation`).

---

## Route 2: `/work` — Curved 3D Depth Gallery (Service Ecosystem: 4 Practices · 14 Disciplines)

### 3D & Motion Experience
* **Curved WebGL Depth Ribbon:** SAWN's 4 flagship Practices and 14 connected Disciplines float along a curved 3D depth ribbon in WebGL space synchronized with DOM editorial cards.
* **Velocity Distortion & Chromatic Aberration:** Scroll velocity dynamically bends the 3D cards along the helix/ribbon and drives subtle `--accent` edge glow and chromatic shift.
* **Filter & Shared-Element Portal:** Filter between All Practices or specific Practice clusters (`01 Create`, `02 Optimize`, `03 Brand`, `04 Structure`). Clicking any Practice or Discipline performs a smooth camera fly-in and View Transition morph into `/work/:slug`.

### Mapped Content & i18n Keys
* **Header:** `prac.label` (`02 — Service ecosystem`), `prac.title` (`Fourteen connected areas of expertise.`), `prac.aside`, `prac.count` (`04 Practices · 14 Disciplines`).
* **4 Flagship Practices & 14 Disciplines (`PRACTICES` array in `i18n.js`):**
  1. **`/work/create` (`01 — Create from idea` / `التأسيس من الفكرة`, Fig: `Genesis`):**
     * `01 / 14`: Business Creation — A to Z (`تأسيس المشاريع من الصفر`)
     * `02 / 14`: Market Research & Feasibility (`دراسات السوق والجدوى`)
  2. **`/work/optimize` (`02 — Optimize performance` / `التحسين الأداء`, Fig: `Convergence`):**
     * `03 / 14`: Waste Reduction & Optimization (`معالجة الهدر وتحسين الأداء`)
     * `04 / 14`: Growth & Expansion Strategy (`استراتيجية النمو والتوسع`)
     * `05 / 14`: Sales Performance Management (`إدارة أداء المبيعات`)
     * `06 / 14`: SAWN Business Health Check (`الفحص الشامل للشركات`)
  3. **`/work/brand` (`03 — Brand presence` / `العلامة الحضور`, Fig: `Signature`):**
     * `07 / 14`: Branding & Rebranding (`الهوية وإعادة بناء العلامة`)
     * `08 / 14`: Customer Experience (`تجربة العميل`)
     * `09 / 14`: Digital & Cloud Solutions (`التحول الرقمي والحلول السحابية`)
  4. **`/work/structure` (`04 — Structure governance` / `الهيكلة الحوكمة`, Fig: `Framework`):**
     * `10 / 14`: Strategy & Restructuring (`الاستراتيجية وإعادة الهيكلة`)
     * `11 / 14`: Governance & Policies (`الحوكمة والسياسات`)
     * `12 / 14`: Financial Advisory & Planning (`الاستشارات والتخطيط المالي`)
     * `13 / 14`: Fractional Finance & Operations (`مدير مالي أو تشغيلي جزئي`)
     * `14 / 14`: Human Resources & Talent (`الموارد البشرية وتطوير المواهب`)

---

## Route 2B: `/work/:slug` — Practice & Discipline Deep-Dive Detail Route

### 3D & Motion Experience
* **Dedicated 3D Architectural Sculpture:** Renders the Practice's signature geometric study (`genesis`, `convergence`, `signature`, or `framework`) as a 3D volumetric wireframe + brushed-gold centerpiece that responds to scroll and cursor parallax.
* **Interactive Discipline Breakdown:** Step-by-step deliverable inspection, pathways cross-link, and next/previous practice navigation with seamless camera interpolation.

---

## Route 3: `/craft` — Interactive X-Ray Blueprint (How We Work & Execution Manifesto)

### 3D & Motion Experience
* **Scroll & Cursor-Driven Split-Screen X-Ray Peel:** A multi-layered 3D architectural monolith representing an enterprise system is progressively peeled by a shader clipping plane (`uCutLine`) synced to scroll progress (`0% → 100%`) and pointer X/Y.
* **Three Visual States Across the Cut Line:**
  1. Exterior obsidian & brushed-gold shell.
  2. `--accent` (`#D6B27C`) glowing structural wireframe blueprint.
  3. Volumetric point-cloud core pulsing at key diagnostic nodes.
* **Synced Milestone Callouts:** As the X-ray cut plane sweeps across the 3D model, it illuminates the 4 methodology stages (`01 Diagnose`, `02 Design`, `03 Execute`, `04 Measure`) and word-by-word manifesto illumination.

### Mapped Content & i18n Keys
* **Header:** `meth.label` (`03 — How we work` / `03 — منهجية التنفيذ`).
* **4 Execution Phases:**
  * `01` — `meth.w1` (`Diagnose.`) / `meth.d1` (`Understand the current situation, challenges and objectives.`)
  * `02` — `meth.w2` (`Design.`) / `meth.d2` (`Define the roadmap, responsibilities and performance measures.`)
  * `03` — `meth.w3` (`Execute.`) / `meth.d3` (`Execute solutions or supervise delivery as agreed.`)
  * `04` — `meth.w4` (`Measure.`) / `meth.d4` (`Measure outcomes and continuously improve.`)
* **Kinetic Manifesto:** `meth.manifesto` (`We connect strategy, operations, brand, technology and measurable results...`).

---

## Route 4: `/lab` — Tactile Physics Sandbox (Client Pathways & Engagement Models)

### 3D & Motion Experience
* **Cursor-Magnetic 3D Physics Sandbox (`@react-three/rapier` / deterministic impulse physics):** Transforms SAWN's 3 Client Pathways (`P—01 Launch`, `P—02 Transform`, `P—03 Accelerate`) and 4 Engagement Models (`A: Advisory`, `B: Advisory + Supervision`, `C: End-to-End Execution`, `—: Commercial Models`) into tactile 3D physical artifacts floating in a zero-gravity magnetic chamber.
* **Interactive Inspection:** Pointer movement exerts magnetic attraction/repulsion impulses. Clicking any artifact snaps it center-stage, morphs the ambient background shader to match its pathway signature glyph, and reveals its deep operational specs and recommended disciplines.

### Mapped Content & i18n Keys
* **Client Pathways (`03.1 — Three client pathways`):**
  * `path.label`, `path.title` (`Launch. Transform. Accelerate.`)
  * `P—01 Launch` (`path.n1`, `path.t1`, `path.d1` + pyramid apex glyph)
  * `P—02 Transform` (`path.n2`, `path.t2`, `path.d2` + intersecting rings glyph)
  * `P—03 Accelerate` (`path.n3`, `path.t3`, `path.d3` + triple chevron glyph)
* **Engagement Models (`03.2 — Engagement models`):**
  * `eng.label`, `eng.sub`, `eng.rows` (`A: Advisory`, `B: Advisory + Supervision`, `C: End-to-End Execution`, `—: Commercial models`).

---

## Route 5: `/contact` — Signal Beacon Terminal (Direct Lines & Engagement Initiation)

### 3D & Motion Experience
* **Live 3D Shader Terrain & Wireframe Signal Sphere:** Minimal, high-contrast typographic terminal backed by a live 3D GLSL wireframe beacon sphere and undulating coordinate grid glowing in `--accent` (`#D6B27C`).
* **Real-Time Input & Pointer Ripple:** Pointer movement, keystrokes in the interactive scope builder / inquiry terminal, and clicking copy/call chips trigger radial shockwave ripples across the 3D shader surface.

### Mapped Content & i18n Keys
* **Header & Giant Display:** `con.label` (`04 — Contact us`), `con.giant` (`Let’s build what’s next.` / `لنبدأ معاً.`).
* **Three Onboarding Steps (`con.next`):**
  * `01`: Tell us about your business idea or operational challenges.
  * `02`: Together we define the scope, timeline and engagement model.
  * `03`: From vision to execution. From challenges to growth.
* **Direct Lines (`con.reach`):**
  * Email (`CONTACT.email` / `con.pending`: `Address to follow` / `يُعلَن قريباً`)
  * Phone 01: `00964 772 222 2222` (`tel:+9647722222222` + one-click Copy chip with clipboard feedback)
  * Phone 02: `00964 782 222 2222` (`tel:+9647822222222` + one-click Copy chip with clipboard feedback)
* **Interactive Pathway & Scope Terminal:** Allows prospective clients to select their pathway (`Launch`, `Transform`, `Accelerate`) and engagement model (`Advisory`, `Supervision`, `End-to-End`) while rippling the 3D signal beacon.
* **Footer:** `foot.1` (`© 2026 SAWN — صَوْن`), `foot.2` (`Business Advisory & Development`), `foot.top`.
