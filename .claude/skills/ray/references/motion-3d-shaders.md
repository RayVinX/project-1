# Motion, 3D and shaders

## Header

**Governs:** interactive web effects, WebGL and Three.js scenes, particle and point-cloud systems, procedural and ASCII art, and the art direction of launch videos and hero reels.

**Loaded when:** the request or repository involves an interactive hero, WebGL, Three.js, canvas or SVG animation, particle systems, shaders, scroll animation, creative coding, procedural or ASCII visuals, or product launch video and motion.

**How the supervisor uses it:** in planning, to choose one hero effect that serves the product story and to specify its implementation, budget and fallbacks. In dispatch, by pasting the worker injection block into every motion brief with the chosen effect's full entry. In verification, by measuring frame rate, checking the fallbacks, and auditing the gates.

**Verification note:** package names, import paths and browser support in this file were checked on 2026-12-06 against the three.js repository, the npm registry, browser-compat-data and the WICG explainer. Items marked "verify against current docs" could not be confirmed from a primary source. Recheck anything version-specific before specifying it for a project.

## Contents

1. Part 1: The 10 non-slop interactive web effects
2. Global motion rules
3. Part 2: WebGL / Three.js and experimental browser shaders
4. Part 3: Procedural, generative and visual direction libraries
5. Tooling map
6. Budgets and constraints
7. Gates
8. Worker injection block

---

## Part 1: The 10 non-slop interactive web effects

Each entry gives the effect, the implementation approach, the performance budget, the fallback, and when not to use it.

### Effect 1: Liquid Cursor Reveal

A fluid simulation driven by pointer velocity that reveals a secondary image or layer beneath.

- **Implementation:** keep velocity and dye fields on ping-pong framebuffers at reduced resolution. Each frame: advect velocity, inject a splat from the pointer delta, project (divergence, pressure iterations, gradient subtraction), advect dye. Use the dye field as the mask that mixes the top texture with the hidden one in the final fragment shader. Dissipation on both fields heals the surface. Handle touch through pointer events so a finger drag works the same way.
- **Performance budget:** simulation textures 256px on the long side on mobile and 512px on desktop, half-float. Twenty pressure iterations at most. Total GPU time for the effect under 4ms per frame on a mid-range laptop. A cheaper variant drops the pressure solve and advects a decaying mask.
- **Fallback:** without WebGL, a soft radial CSS mask follows the pointer. Under reduced motion, show the top layer with a static partial reveal.
- **When not to use:** when the hidden layer carries information the user needs. A hover-only reveal is unreachable by keyboard and awkward on touch.

### Effect 2: 3D Page Flythrough

Tilting the entire page into 3D perspective space on scroll (for example HTML-in-Canvas or WebGL projection).

- **Implementation:** three routes, in order of reliability. (a) CSS 3D: a `perspective` parent and a `transform-style: preserve-3d` wrapper whose `rotateX` and `translateZ` follow scroll progress. (b) WebGL projection: render sections as textured planes, with the live DOM shown at rest. (c) HTML-in-Canvas: draw live DOM into a canvas or texture. This API is Chromium-only (reported stable in Chrome and Edge 157, no Firefox or Safari support) and its names changed during the origin trial; the 2D method in the current WICG explainer is `drawElementImage`. Feature-detect it, fall back to route (a), and verify against current docs before writing code. The DOM stays selectable and accessible in every route.
- **Performance budget:** animate transform and opacity only, with no layout work per frame. Maximum tilt of about 30 degrees so text stays readable. The effect spans no more than about 150vh of scroll.
- **Fallback:** a flat page whose sections fade in. Under reduced motion, no tilt.
- **When not to use:** long-form reading pages, forms, or anywhere text must be read while the page is tilted.

### Effect 3: Object Click Momentum

3D rigid-body physics where cursor movement knocks objects around and clicks shift materials and colors.

- **Implementation:** a physics engine such as Rapier (`@dimforge/rapier3d`, or `@react-three/rapier` with React Three Fiber). The pointer is a kinematic sphere collider projected onto a plane at object depth, with velocity derived from pointer deltas. Objects are instanced meshes with simple convex colliders. Step physics on a fixed timestep with an accumulator. A click raycasts to an object and cycles its material or color variant through an instance attribute. Bodies sleep at rest.
- **Performance budget:** 200 dynamic bodies on desktop and 60 on mobile. Physics step under 2ms. No triangle-mesh colliders on dynamic bodies.
- **Fallback:** a static arranged composition with a hover color shift. Under reduced motion, no physics.
- **When not to use:** when objects would cover the headline or CTA, or when the brand needs calm and trust more than play.

### Effect 4: Particle Disintegration

About 150k GPU particles forming a 3D mesh that scatters dynamically on cursor proximity and reforms.

- **Implementation:** sample target positions from the mesh surface with `MeshSurfaceSampler` (`three/addons/math/MeshSurfaceSampler.js`) and store them as an attribute. Simulate on the GPU: a stateless vertex shader for the cheapest version, `GPUComputationRenderer` (`three/addons/misc/GPUComputationRenderer.js`) with position and velocity textures for stateful physics, or WebGPU compute through TSL with the automatic WebGL2 fallback. Unproject the pointer to a point in the scene; apply a repulsion force that falls off with distance, plus curl noise; spring each particle back to its target. Render as one `Points` draw call with round sprites.
- **Performance budget:** about 150k particles on desktop and 30k to 50k on mobile. One draw call and at most two simulation passes. Point size about 3 device pixels at most, to limit overdraw. 60fps on a mid-range laptop.
- **Fallback:** a pre-rendered poster of the formed mesh. Under reduced motion, the particles hold the formed shape and do not scatter.
- **When not to use:** when the object's fine detail must be readable at once, as with a product shot that sells on detail.

### Effect 5: Genie Scroll

A macOS Genie-style card pinch and warp distortion tied to scroll velocity, snapping cleanly back at rest.

- **Implementation:** render cards as subdivided WebGL planes (about 32 by 32 segments) synchronized with their DOM positions. Smooth the scroll velocity with an exponential moving average and clamp it. In the vertex shader, pinch x toward a target column as a function of y and velocity. Return to rest with a critically damped spring so there is no overshoot. Show crisp DOM text at zero velocity.
- **Performance budget:** twelve planes visible at most, textures up to 1024px, distortion clamped to about 15% of card width.
- **Fallback:** plain cards with a small translate on scroll. Under reduced motion, no distortion.
- **When not to use:** text-dense cards the user reads while scrolling, and data tables.

### Effect 6: 3D Product Flip

Scroll or click rotates a 3D product model and swaps its label or texture mid-turn.

- **Implementation:** a glTF model compressed with Draco or Meshopt (`DRACOLoader`, `MeshoptDecoder`) with KTX2 textures (`KTX2Loader`). Map rotation to scroll progress, or tween it on click over 600 to 900ms. Swap the label texture while the label faces away from the camera, so the change is never seen. Preload both textures and give them the same UV layout. Light with a small environment map.
- **Performance budget:** model under 3MB compressed and under 100k triangles. Textures up to 2048px, GPU-compressed.
- **Fallback:** a two-still crossfade. Under reduced motion, the same crossfade without rotation.
- **When not to use:** when the label carries text that must be read, such as regulatory information. Provide the flat label as well.

### Effect 7: Hyperspace Tunnel

Scroll propels the camera through a 3D cylindrical tunnel of media panels that stretch with warp speed.

- **Implementation:** place panels on the inner surface of a cylinder along the z axis. Camera z follows scroll progress, and panels are recycled as they pass. Stretch panels along z and widen the field of view (by up to about 20 degrees) in proportion to scroll velocity. Add fog for depth. Play video only on the nearest two or three panels and show posters on the rest.
- **Performance budget:** 24 panels visible at most, textures up to 1024px with mipmaps.
- **Fallback:** a vertical gallery. Under reduced motion, the gallery, or the tunnel at a slow constant speed with no stretch.
- **When not to use:** when users need to compare items side by side. Fast forward motion can cause discomfort, so the reduced-motion path is not optional here.

### Effect 8: Clip-Path Reveal

The viewport is masked by a thin geometric slit that expands smoothly to full screen on entry or scroll.

- **Implementation:** animate `clip-path` from a thin `inset()` or `polygon()` to full. Drive it with CSS scroll-driven animations (`animation-timeline: view()`), which are supported in current Chrome, Edge, Safari and Firefox but only became Baseline in late 2026, so detect them with `@supports` and fall back to GSAP ScrollTrigger or an IntersectionObserver that toggles a class. Scale the inner content from about 1.1 to 1 as it opens. Animate only clip, transform and opacity.
- **Performance budget:** compositor-only properties. No JavaScript on the scroll path where the CSS route is supported. Entry-triggered reveals run 800 to 1200ms with an ease-out curve.
- **Fallback:** an opacity fade. Under reduced motion, the content is open immediately.
- **When not to use:** on the element that is the page's largest contentful paint, if it delays that paint, and not on every section in a row.

### Effect 9: Cylinder Carousel

Project or product cards mapped around a tilted 3D cylinder instead of a flat horizontal slider.

- **Implementation:** in CSS 3D, tilt a `preserve-3d` container and place each card with `rotateY(i × θ) translateZ(r)`, where `r = (cardWidth / 2) / tan(π / n)`. Rotate the container by dragging, with inertia and a spring snap to the nearest card. The front card is the focused, interactive one; the others are dimmed and inert. Arrow keys and visible previous and next buttons work.
- **Performance budget:** twelve cards at most, images up to 800px and lazy-loaded, transform-only animation.
- **Fallback:** a scroll-snap row. Under reduced motion, the same row.
- **When not to use:** when users need to compare several items at once, or when there are more than twelve.

### Effect 10: Agentic Build

A choreographed swarm of animated cursors live-assembling layout blocks on scroll.

- **Implementation:** a scripted, deterministic timeline scrubbed by scroll (a GSAP timeline with ScrollTrigger, or a CSS scroll timeline). Three to five cursors follow fixed paths and carry blocks into place. The final state is the real layout, present in the DOM from the start: blocks begin visually offset by transforms and end at identity. Cursors are decorative, hidden from assistive technology, and ignore pointer events. Nothing is random per frame.
- **Performance budget:** five cursors and twenty animated blocks at most. Transform and opacity only. The timeline spans no more than about 200vh of scroll.
- **Fallback:** the final layout shown immediately. Under reduced motion, the same.
- **When not to use:** when the product has nothing to do with building, agents or collaboration. The metaphor has to match the product.

---

## Global motion rules

- **Purpose first.** Each effect must serve the product story. Use one hero effect per page, plus supporting micro-motion. Never stack several of the ten in one viewport.
- **Frame budgets.** 60fps on a mid-range laptop and a 30fps floor on a mid-range phone. Cap device pixel ratio at 2, and at 1.5 on mobile.
- **Lifecycle.** Initialize WebGL only when the canvas nears the viewport. Pause rendering when the canvas is offscreen or the tab is hidden. Dispose of geometries, materials and textures on teardown. Handle `webglcontextlost` and `webglcontextrestored`.
- **Progressive enhancement.** The hero has a static first paint. 3D code is split into its own chunk and loaded after that paint. Core Web Vitals targets at the 75th percentile: LCP 2.5s or less, INP 200ms or less, CLS 0.1 or less.
- **Reduced motion and safety.** Every effect has a static or minimal alternative under `prefers-reduced-motion`. No scroll-jacking that breaks native scrolling, the keyboard or the back button. Nothing flashes more than three times in any one second. Content stays in the DOM.
- **Input.** Pointer-driven effects work with touch. Decorative canvases are hidden from assistive technology; interactive ones are keyboard-operable.
- **Timing vocabulary.** Micro-interactions 120 to 200ms. Interface transitions 200 to 400ms. Scene transitions 600 to 1200ms. Stagger 30 to 80ms. No linear easing on interface motion. Ease-out curves for entrances and springs for physical objects.

---

## Part 2: WebGL / Three.js and experimental browser shaders

### Interactive point-cloud systems

Inspired by `gather.be-of-dao.com`: convert images and 3D meshes into smooth, browser-native particle systems with tunable `wind direction`, `depth` and `sparse/dense` density, and the interactive modes `DRAW`, `TRACK`, `LINKS`, `SCAN`, `TRAILS` and `MARKS`.

**Pipeline**

1. **Source to points.** For an image, sample pixels on a grid or by brightness-weighted importance. Each point takes its xy from the pixel position and its color from the pixel. For a mesh, sample the surface with `MeshSurfaceSampler`, weighted by area, and take color from the texture or vertex colors.
2. **Depth.** Derive z from luminance or from a depth map. The `depth` control scales that displacement. Pointer movement adds parallax.
3. **Density.** The `sparse/dense` control sets the point count or sampling stride. Compensate point size as density changes so overall brightness holds.
4. **Wind.** `wind direction` is a vector uniform with a strength. Displacement is the direction multiplied by strength and by a noise field that scrolls over time, plus a little curl turbulence. A spring returns each point home.
5. **Render.** One `Points` draw call with round sprites drawn in the fragment shader and size attenuation.
6. **Controls as uniforms.** Every control is a uniform (for example `uWindDir`, `uWindStrength`, `uDepth`, `uDensity`, `uPointSize`, `uPointer`, `uMode`), so it can be animated and tuned. A tuning panel (`lil-gui` or `leva`) is used in development and removed from production builds.

**The six modes**

The reference site could not be reached from the environment where this file was written, so the definitions below are working definitions. If you can open the site, confirm each one there and adjust.

#### Mode: DRAW

Pointer strokes attract or paint particles. Record the stroke into an offscreen trail texture that fades over a few seconds. Particles sample that texture and are displaced or recolored along the stroke.

#### Mode: TRACK

Particles follow the pointer or a tracked subject. A target point (the pointer, or the centroid of a subject detected in video) attracts a share of the particles or steers the focus. Smooth the target so it does not jitter.

#### Mode: LINKS

Lines between neighboring particles within a distance threshold. Compute neighbors on a subset (about 2,000 points at most) with a spatial hash grid, and draw them as line segments whose opacity falls with distance.

#### Mode: SCAN

A sweeping plane that lights or displaces particles as it passes. A uniform moves the plane along an axis; brightness and displacement follow a smooth band around the plane's position.

#### Mode: TRAILS

Fading motion trails from a feedback buffer. Render into a persistent target; each frame, fade the previous contents by a factor between 0.9 and 0.97, then draw the particles on top.

#### Mode: MARKS

Persistent labeled markers on selected points. A click pins a HUD-style marker with coordinates to a point. Markers are overlays that follow the point's projected screen position.

### Agency-grade 3D choreography

#### Choreography 1: Particle preloaders

The loader is the first scene, not a spinner. Particles show real load progress, then resolve into the hero's opening composition, so the transition from loading to content is one continuous motion. Keep the preloader's own payload small enough to appear at once, and skip it on repeat visits when assets are cached.

#### Choreography 2: Iridescent and refractive distorted glassmorphism cards

Physically based glass: `MeshPhysicalMaterial` with `transmission`, `ior`, `thickness`, `iridescence` and `dispersion`, or drei's `MeshTransmissionMaterial` in React Three Fiber. Add noise-driven distortion to the normals so the refraction moves. Transmission needs an extra render pass, so limit it to a few cards and lower its resolution on mobile. Text on glass still has to meet contrast requirements against the brightest background behind it.

#### Choreography 3: Scroll-driven 3D camera choreography

A camera path as a `CatmullRomCurve3`, sampled with `getPointAt` by scroll progress, with separate look-at targets and section anchors so each content section has a designed camera position. Smooth the progress value. Native scrolling stays in control: the camera follows the scroll position and never captures the wheel.

#### Choreography 4: Seamless dark-mode transitions

Interpolate shader uniforms and CSS variables between the two themes over 400 to 600ms. Never hard-swap. Where supported, wrap the DOM change in the View Transitions API (`document.startViewTransition`, available in current Chrome, Edge, Safari and Firefox) for a shaped reveal, and animate the 3D scene's uniforms in step with it.

---

## Part 3: Procedural, generative and visual direction libraries

### Real-time procedural / ASCII art

Python with NumPy and Pygame, or WebGL/Canvas, at 30 to 60fps: math-driven 3D and 2D geometry, enhanced with layered bloom and haze post-processing.

**Technique notes**

- **Luminance-to-character ramp.** Map each cell's brightness to a character ramp ordered by ink density, for example ` .:-=+*#%@`.
- **Cell grid with depth.** A monospace grid (for example 160 by 90 cells) with a per-cell depth buffer, so nearer points overwrite farther ones.
- **Vectorized math.** Project, shade and bin all points with array operations. No per-pixel or per-point Python loops.
- **Fixed timestep.** Advance the simulation in fixed steps, independent of frame rate.
- **Seedable randomness.** One seeded random source, so every run is reproducible.
- **Rendering.** In Pygame, pre-render each glyph to a surface once and blit from that atlas. In the browser, draw glyphs from an atlas texture in a fragment shader.
- **Bloom and haze.** Before mapping to characters, threshold the bright cells, blur them at two scales and add the result back. Blend distant cells toward a haze color by depth.

#### Scene 1: Blooming point-cloud flowers

Place florets by phyllotaxis (the golden angle, about 137.5 degrees). Model petals as parametric surfaces that open as an eased bloom parameter rises. Rotate the cloud in 3D, project it, and depth-sort into cells.

#### Scene 2: Seasonal lakeside reflection, wind and snowfall

Layers: a sky gradient, a tree line from a noise heightfield, and a lake that mirrors the upper half with a horizontal sine ripple growing with distance from the shore. One shared noise field is the wind: it bends the trees and drifts the particles. Snow falls at terminal velocity with horizontal sway. A season parameter changes the palette and the particle type (petals, leaves, snow).

#### Scene 3: Biomechanical pulsing jellyfish

A biomechanical pulsing jellyfish with color waves, glints and firework particle bursts. The bell is a hemispherical parametric surface with a radial pulse that travels from apex to rim. Tentacles are lagged chains that follow the bell. Color waves travel along the body as a function of arc length minus time. Glints are sparse cells pushed to full brightness by a noise threshold. Firework particle bursts are radial emissions with gravity and drag that fade over their lifetime.

### Editorial / VFX motion direction

#### Direction 1: SaaS launch motion storytelling

Scattered signals → unified node convergence → fluid UI and code-editor spotlight with live fix highlights → organic mind-map tree growth → crisp kinetic typography.

- **Technique:** one continuous camera move, with elements reused between beats so each transition is a transformation and not a cut. Type is set in the product's own typefaces.
- **Shot breakdown, default timings for a 24-second cut (scale proportionally for 20 to 30 seconds):**
  1. 0 to 4s: scattered signals. Points of light and fragments of data drift without order.
  2. 4 to 8s: unified node convergence. The fragments pull into a single node.
  3. 8 to 15s: fluid UI and code-editor spotlight. The node opens into the product interface; a highlight sweeps a line of code and the fix appears live.
  4. 15 to 20s: organic mind-map tree growth. Branches grow out of the fixed line, showing reach.
  5. 20 to 24s: crisp kinetic typography. The product name and one line, then the end card with the CTA.

#### Direction 2: High-contrast monochrome architectural data-grid kinetic graphics

- **Technique:** pure black and white plus the project's single accent. Orthographic and axonometric grids, 1px lines, numerals in monospace, modular blocks that snap to the grid on the beat.
- **Shot breakdown:** grid draws on, line by line. Data cells populate in sequence. Cells extrude into an axonometric structure. Hard cut to a typographic lockup on the same grid.

#### Direction 3: Painterly optical-flow / motion-blur impressionist shader aesthetics

- **Technique:** frame feedback displaced along a flow field. Keep the previous frame, advect it along the flow (optical flow from the source footage, or curl noise), and blend in 5 to 15% of the new frame. Smear along the flow direction for a brush-stroke quality.
- **Shot breakdown:** a sharp subject at rest. Movement begins and the image smears into strokes. The subject holds, and the image resolves back to sharp.

#### Direction 4: Radial macro-to-cosmic match-cuts

With technical HUD coordinate tracking boxes (`x / y`), ordered dithering and subtle chromatic aberration.

- **Technique:** cut between circular forms at different scales (an iris, a lens, a planet, a galaxy) with centers and radii aligned across the cut. HUD boxes are 1px rectangles with monospace `x / y` coordinate labels that track features. Ordered dithering uses a Bayer matrix (4 by 4 or 8 by 8). Chromatic aberration is a radial channel offset of a few pixels at the edges at most, and zero at the center.
- **Shot breakdown:** hold on a macro iris with tracking boxes. Push in. Match-cut to a cosmic body of the same radius. Pull out to a dithered gradient sky.

#### Direction 5: Cinematic bioluminescent and portal lighting

With atmospheric color grading for hero reels.

- **Technique:** a dark scene lit by its own emissive sources: cool bioluminescent glow as key light and a warm portal rim as contrast. Volumetric haze, strong falloff, a complementary cool-and-warm grade, slightly lifted and tinted blacks, and bloom on emissive elements only.
- **Shot breakdown:** darkness. A first glow. The subject revealed, rim-lit by the portal. A wide atmospheric hero frame. The logo.

---

## Tooling map

Checked on 2026-12-06. Recheck versions before specifying them.

| Need | Option | Notes |
|---|---|---|
| 3D engine | `three` (r187 at the time of checking) | Addons import from `three/addons/...` |
| React binding | `@react-three/fiber`, `@react-three/drei` | drei provides `MeshTransmissionMaterial` |
| WebGPU | `three/webgpu` (`WebGPURenderer`), `three/tsl` | Falls back to a WebGL 2 backend automatically |
| Scroll and timelines | `gsap` with `gsap/ScrollTrigger` | Free for commercial use including plugins; a proprietary no-charge license, not open source |
| Smooth scroll | `lenis` | The old `@studio-freight/lenis` package is deprecated |
| Physics | `@dimforge/rapier3d`, `@react-three/rapier` | |
| Post-processing | `postprocessing`, `@react-three/postprocessing` | |
| Timeline editor | `@theatre/core` | Last public npm release was in May 2024; treat as stale and prefer GSAP timelines unless the project already uses it |
| Tuning panels | `lil-gui`, `leva` | Development only |
| Native scroll animation | CSS `animation-timeline: scroll()` and `view()` | Feature-detect with `@supports` |
| Theme and page transitions | `document.startViewTransition` | |
| HTML-in-Canvas | WICG proposal | Chromium-only; verify against current docs |

---

## Budgets and constraints

| Item | Limit |
|---|---|
| Hero effects per page | 1 |
| Frame rate | 60fps mid-range laptop, 30fps floor mid-range phone |
| Device pixel ratio | 2 maximum, 1.5 on mobile |
| Particle count | About 150k desktop, 30k to 50k mobile |
| Physics bodies | 200 desktop, 60 mobile |
| Model size | Under 3MB compressed, under 100k triangles |
| Texture size | Up to 2048px, GPU-compressed; 1024px for panels and cards |
| 3D JavaScript | Separate chunk, loaded after first paint, 350KB gzipped or less |
| Core Web Vitals | LCP 2.5s or less, INP 200ms or less, CLS 0.1 or less |
| Flash rate | No more than three flashes in any one second |
| Micro-interaction | 120 to 200ms |
| Interface transition | 200 to 400ms |
| Scene transition | 600 to 1200ms |
| Stagger | 30 to 80ms |
| Chromatic aberration | A few pixels at the edges at most |

---

## Gates

1. The page has one hero effect, and no viewport shows more than one of the ten effects.
2. Measured frame rate is 60fps on a mid-range laptop and at least 30fps on a mid-range phone, from a recorded performance trace.
3. Device pixel ratio is capped at 2, and at 1.5 on mobile.
4. WebGL initializes only near the viewport, and the render loop stops when the canvas is offscreen or the tab is hidden.
5. Geometries, materials and textures are disposed on teardown, and context loss and restore are handled.
6. A static first paint exists without the 3D chunk, and the 3D code loads after it.
7. LCP is 2.5s or less, INP 200ms or less and CLS 0.1 or less on a throttled mobile profile.
8. With `prefers-reduced-motion: reduce` emulated, every effect shows its static or minimal alternative.
9. With WebGL disabled, the fallback renders and the page is usable.
10. Native scrolling, keyboard scrolling and the back button all work through every effect.
11. Nothing flashes more than three times in any one second.
12. All content is present in the DOM and selectable, and headings exist in the page source.
13. Decorative canvases are hidden from assistive technology, and interactive ones are keyboard-operable.
14. Pointer-driven effects respond to touch.
15. Durations fall within the timing vocabulary, and no interface motion uses linear easing.
16. Models, textures and the 3D chunk are within their size budgets.
17. No development tuning panel ships in the production bundle.
18. Every version-specific API used was checked against current official documentation, with the link recorded.

---

## Worker injection block

Paste the block below into every motion or 3D brief, then add the full entry for the chosen effect and the project's tokens.

```text
RAY MOTION AND 3D RULES. Your output is audited against every line.

PURPOSE
- Build the one hero effect named in this brief. Do not add other effects. Supporting micro-motion only.
- The effect must serve the product story stated in the brief.

PERFORMANCE
- 60fps on a mid-range laptop, 30fps floor on a mid-range phone.
- Cap device pixel ratio at 2 (1.5 on mobile).
- Initialize WebGL only when the canvas nears the viewport. Stop the render loop when offscreen or when the tab is hidden.
- Dispose geometries, materials and textures on teardown. Handle webglcontextlost and webglcontextrestored.
- Animate transform, opacity and clip only on the DOM. No layout work per frame.
- Budgets: about 150k particles desktop and 30k-50k mobile; 200 physics bodies desktop and 60 mobile;
  models under 3MB and 100k triangles; textures up to 2048px, GPU-compressed.

PROGRESSIVE ENHANCEMENT
- The hero has a static first paint (poster). Put 3D code in its own chunk loaded after first paint.
- Targets: LCP 2.5s or less, INP 200ms or less, CLS 0.1 or less.
- Provide a no-WebGL fallback that leaves the page fully usable.

SAFETY AND ACCESS
- Provide a static or minimal alternative under prefers-reduced-motion for every moving element.
- No scroll-jacking. Native scroll, keyboard scroll and the back button keep working.
- Nothing flashes more than three times in any one second.
- All content stays in the DOM. Decorative canvases are aria-hidden. Interactive canvases are keyboard-operable.
- Pointer-driven effects work with touch.

TIMING
- Micro-interactions 120-200ms. Interface transitions 200-400ms. Scene transitions 600-1200ms. Stagger 30-80ms.
- No linear easing on interface motion. Ease-out for entrances, springs for physical objects.

DISCIPLINE
- Check every version-specific API against current official docs and record the link. If you cannot verify one,
  say so in your report instead of guessing.
- Remove development tuning panels from production builds.
- No per-frame randomness in scripted sequences. Use a seeded source.

Before reporting, record a performance trace, test reduced motion and the no-WebGL fallback,
and list any rule above you could not meet, with the reason.
```
