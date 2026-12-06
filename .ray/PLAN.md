# Plan: SAWN site (project-1) — redesign "The Thread"
Updated: 2026-12-06

## Goal and success criteria
The owner finds the site bloated and wants it professional but visually striking, with 3D and scroll transitions in the spirit of a cinematic reference site (not a copy of it).
Done when the page is rebuilt around one 3D motif, every legacy effect listed under "Remove" is gone, all content is still present in English and Arabic, and every gate below passes.

## Concept
SAWN (صَوْن) means to safeguard. Its promise is "one partner" carrying a business from idea to growth. The logo is a ribbon S.
One motif carries the whole page: **a single gold thread**, a woven ribbon of fine filaments rendered in real 3D (WebGL2 points, no library). It is fixed behind the content and re-forms for each chapter as the visitor scrolls. Nothing else on the page moves except short text reveals.

| Chapter | Section id | Thread form | Meaning |
|---|---|---|---|
| 0 | `hero` | **Mark**: the ribbon traces the SAWN S, turning slowly | The brand |
| 1 | `about` | **Convergence**: loose strands gather into one line | One partner |
| 2 | `practice` | **Four strands**: four upright twisted columns | Four practices |
| 3 | `method` | **Cycle**: a ring with four arcs | Diagnose, Design, Execute, Measure |
| 4 | `pathways` | **Ascent**: three curves rising toward the end side | Launch, Transform, Accelerate |
| 5 | `contact` | **Seal**: one closed ring | To safeguard |

Interaction with meaning: opening or hovering a practice row lights its strand; the method step in view lights its arc.

## Remove (the bloat)
Opening curtain; custom cursor and its labels (`cursor:none`); floating logo button ("buddy"); corner frame; grain overlay; logo veil; background pools, spotlight, vignette and the 2D vortex canvas with its "tattoo" text; overlay index menu; bottom HUD chapter counter and progress bar; values marquee; both pinned horizontal-scroll stages and their rails; ghost numerals; practice hover preview card; pathway glyph icons; the manifesto paragraph (it repeats the About statement); custom smooth scrolling; "(Est.)", "P—01" and "Fig." labels; outline-only text.

## Keep
All official copy and both languages; the wine, bone and gold palette; the serif display face; the four practices with their fourteen disciplines in an accordion; phone actions (call, copy); the build script and its checks; zero runtime dependencies.

## Design tokens
- Palette (Dark Base + Clean Neutral + 1 Bold Accent): `--ray-base #22050B` (wine), `--ray-neutral #F3ECE2` (bone), `--ray-accent #D6B27C` (gold). Derived only: `--surface #2B0810`, `--line rgba(243,236,226,.14)`, `--muted #AD8E94` (5.1:1 on #4A0F1E). Page background is the flat base with one soft radial lift toward `#3E0B17`; no other gradients.
- Accent use: the single filled button (gold fill, `#22050B` label), the thread, active states, small numerals. Never body text.
- Type, English: Instrument Serif (display), Inter 400/500 (text and labels). Arabic: Amiri (display), IBM Plex Sans Arabic 400/500 (text and labels). No monospace family. Load only the two families of the active language.
- Type scale (six steps): hero `clamp(3rem,7.2vw,7rem)`; section title `clamp(2.2rem,4.4vw,4rem)`; item title `clamp(1.5rem,2.2vw,2rem)`; lead 1.125rem; body 1rem; label .75rem uppercase, tracking .14em (no uppercase or tracking in Arabic, label .8125rem).
- Spacing scale: 4, 8, 12, 16, 24, 32, 48, 64, 96, 128px. Radius: 0 everywhere. No shadows.
- Grid: 12 columns, max width 1440px, gutter `clamp(20px,4.6vw,72px)`. Text sits in columns 1 to 6 on the start side; the thread occupies the end side. Header height 64px.
- Motion: text reveal = line mask rise, 700ms `cubic-bezier(.22,1,.36,1)`, stagger 60ms; fades 400ms; hover and focus 200ms; thread morph scrubbed by scroll; hero assembly 1200ms once on load. Native scrolling only.

## Page structure
1. **Header** (fixed, 64px, solid base colour with a bottom hairline once scrolled): logo (home); nav links About, Practice, Method (hidden under 860px); language switch EN / عربي; "Contact" text link. No filled button in the header.
2. **Hero** `#hero` (chapter 0, one viewport): label "Business Advisory & Development"; h1 "One partner. Complete business solutions."; lede; the page's only filled button "Talk to SAWN" (to `#contact`); the line "صَوْن Ṣawn — to safeguard, to preserve".
3. **About** `#about` (chapter 1): label; statement; three columns Vision, Mission, Why SAWN; the four values as one quiet text line.
4. **Practice** `#practice` (chapter 2): label; title; aside and count; four accordion rows (number, title, tagline, discipline count); opening a row reveals its disciplines (title, subtitle, four bullets each).
5. **Method** `#method` (chapter 3): label; four steps as a vertical list.
6. **Pathways** `#pathways` (chapter 4): label; title; three pathways as three columns; engagement models as a four-row table.
7. **Contact** `#contact` (chapter 5): label; heading "Let's build what's next."; three next steps; phone rows with Call and Copy; email row only when an address is set; footer.

## Contracts between workstreams
**DOM hooks (W1 provides):** `<canvas class="thread js-thread" aria-hidden="true">` fixed, full viewport, behind `main`; sections carry `data-chapter="0".."5"`; `html` gets class `js` when scripts run and `dir="rtl"` in Arabic.

**Thread API (W2 provides in `assets/js/thread.js`, a plain script that sets `window.SAWN_THREAD`):**
- `mount(canvas, { reduced, rtl })` returns `true`, or `false` when WebGL2 is unavailable (then it does nothing else and never throws).
- `setScroll(c)`: `c` is a float from 0 to 5. The integer part is the current chapter, the fraction is the travel toward the next. The thread holds each form through the middle of a chapter and morphs between them.
- `setFocus(i)`: `-1` for none; `0..3` highlights one strand in chapter 2 or one arc in chapter 3.
- `setPointer(nx, ny)`: pointer position from -1 to 1 for a small parallax.
- `setRtl(bool)`: mirrors the horizontal placement.
- `resize()`, `destroy()`.
The thread owns its own animation loop, pauses when the tab is hidden, caps pixel ratio, and handles context loss. W1's app only calls the API.

**Chapter float (W1 computes):** from the vertical centre of the viewport relative to the centres of consecutive `[data-chapter]` sections, recomputed on scroll (throttled to animation frames), on resize and after an accordion row opens or closes.

## Dispatch board
| ID | Workstream | Worker type | Files owned | Depends on | Gates | Status |
|---|---|---|---|---|---|---|
| W1 | Page rebuild: structure, styles, app script, translations | general-purpose | index.html, assets/css/sawn.css, assets/js/sawn.js, assets/js/i18n.js, build.mjs | Contracts above | G1-G8, G10-G17 | Verified |
| W2 | 3D thread scene | general-purpose | assets/js/thread.js | Contracts above | G9, G12, G16 | Verified |

## Gates
- G1 `npm run build` passes (it must also syntax-check `thread.js`).
- G2 No console or page errors, EN and AR, at 1920x1080, 1440x900, 1366x650, 1280x600, 768x1024, 390x844, 390x667, 320x568.
- G3 No horizontal overflow at any of those sizes.
- G4 Every text style is at least 4.5:1 (under 24px) or 3:1 (24px and larger) against #4A0F1E; text placed over the thread stays readable in screenshots.
- G5 None of the removed elements or behaviours remain (no `.curtain`, `.cursor`, `.buddy`, `.grain`, `.frame`, `.veil`, `.marquee`, `.hstage`, `.menu`, HUD counter; no `cursor:none`; no wheel or touch `preventDefault`).
- G6 At most one filled accent button is visible in any viewport, at 390, 768 and 1440 wide.
- G7 Header has at most five links plus the language switch, with no duplicate destinations.
- G8 Native scrolling: wheel, keyboard and anchor links move `scrollY`; the back button is unaffected.
- G9 Thread: mounts with WebGL2; six visibly distinct forms; focus highlight works; with WebGL unavailable the page is fully usable and error-free.
- G10 Content parity, EN and AR: 4 practices, 14 disciplines, 4 steps, 3 pathways, 4 engagement rows, 3 next steps, 2 phones.
- G11 Only two font families are requested for the active language.
- G12 Weight: scripts total 120KB or less unminified, stylesheet 40KB or less, no dependencies.
- G13 The 20-rule anti-slop audit passes, with screenshot evidence.
- G14 Hero fits one viewport with nothing clipped or overlapping at all eight sizes, EN and AR.
- G15 Keyboard: skip link, logical tab order, visible focus, accordion `aria-expanded`, language buttons `aria-pressed`.
- G16 Reduced motion: all content visible without animation; the thread shows a static form and does not animate.
- G17 Without JavaScript, all text content is visible.

## Not verifiable in this environment
Frame rate on real hardware (headless Chromium renders WebGL in software), Firefox and Safari, real touch devices.

## Blockers
- SAWN's email address (row hidden until supplied).

## Gate status (supervisor integration audit, Chromium, built dist)
- Measured by the supervisor: G1, G2, G3, G5, G6, G10, G11, G12, G14 pass at all eight sizes in EN and AR (16 of 16 runs, 0 errors).
- Checked by the supervisor in screenshots: G4 (text over and beside the thread), G9 (six forms, morph frames), G13 (20-rule audit; rule 18 "claims next to proof" has no client evidence to show, recorded as a content gap).
- Passed in the workers' own measurements and not re-run by the supervisor: G7, G8, G15, G16, G17, and the no-WebGL fallback.
- One fix round: the Convergence and Ascent forms were moved clear of the text column (now at or beyond 52% of the width).

## Next step
Commit and push `claude/fix-website` when the user asks. Owner to try it on a real laptop and phone for frame rate.
