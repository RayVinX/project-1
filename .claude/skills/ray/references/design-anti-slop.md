# Design anti-slop

## Header

**Governs:** every visible surface of a web product: landing pages, marketing sites, dashboards, brand systems, hero visuals, typography, layout, copy and the evidence that backs claims.

**Loaded when:** the request or the repository involves web UI, a landing page, a website, a dashboard, brand, palette, copy, a hero, a pricing page or a visual redesign.

**How the supervisor uses it:** in planning, to produce design tokens, a hero composition and copy rules. In dispatch, by pasting the worker injection block at the end of this file into every UI brief together with the project's own tokens. In verification, by scoring the 20 rules and the gates below against the built result, with evidence for each.

"Slop" here means output that could belong to any product: default gradients, stock imagery, filler copy, decoration without meaning. Each rule exists to force a decision that is specific to this product.

## Contents

1. Part 1: The 20 anti-slop (UNSLOP) rules
2. Part 2: The 3-color brand palette formula
3. Part 3: The 3-layer hero composition stack
4. Part 4: Typography, layout, copy, evidence, states and accessibility
5. Budgets and constraints
6. Gates
7. Worker injection block

---

## Part 1: The 20 anti-slop (UNSLOP) rules

### Rule 1: Replace generic stock and AI-slop visuals with cohesive, art-directed assets

Use Higgsfield-generated assets, bespoke photography or 3D, produced to one art direction.

- **Why its absence reads as slop:** mismatched stock photos and unedited AI images are the fastest signal that nobody directed the page. The viewer has seen the same image elsewhere.
- **Detect:** all images share one lighting direction, one color grade and one subject treatment. Ask of each image: could it be moved to a competitor's site unnoticed? If yes, it fails.
- **Fix:** write one asset brief (subject, lens, lighting, palette, mood) and generate or shoot every image against it. Replace anything that cannot be brought into the set.

### Rule 2: Kill generic purple/indigo AI gradients

- **Why its absence reads as slop:** the purple-to-indigo wash is the default output of most generators and templates, so it marks a page as untouched.
- **Detect:** no purple-to-indigo or purple-to-pink washes on backgrounds, buttons or text. Search styles for gradient declarations and utility classes that combine purple, violet, indigo, fuchsia or pink stops.
- **Fix:** use the project's base color as a flat or subtly lit surface. The ban is on the default gradient wash, not on indigo used deliberately as a single hue.

### Rule 3: Merge duplicate navigation links; keep the top nav minimal

- **Why its absence reads as slop:** repeated destinations show the navigation was accumulated, not designed, and they dilute the primary action.
- **Detect:** no destination appears twice in the header. Five or fewer top-level items plus one CTA.
- **Fix:** merge duplicates, move secondary links to the footer, and keep a single CTA in the header.

### Rule 4: Remove redundant and nested cards and extra containers

- **Why its absence reads as slop:** boxes inside boxes add borders and padding without adding structure, and they make the page look generated from a component library.
- **Detect:** no card inside a card. Every bordered or filled container either groups related items or separates unrelated ones.
- **Fix:** delete wrappers that do neither job. Let spacing and alignment carry the grouping.

### Rule 5: Blend imagery and visual assets seamlessly into page backgrounds

No harsh boxy cutouts.

- **Why its absence reads as slop:** a rectangular image dropped on a contrasting background looks pasted in.
- **Detect:** image edges resolve into the background through matched color, a mask, a gradient fade or a full-bleed crop.
- **Fix:** match the image's background to the page base color, apply an edge mask or fade, or crop to full bleed.

### Rule 6: Drop fake, misleading or decorative status badges and pills

- **Why its absence reads as slop:** "New", "Beta" and "AI-powered" pills with nothing behind them are noise, and readers learn to distrust the rest of the page.
- **Detect:** every badge states something true, current and useful to the reader.
- **Fix:** remove badges that fail that test. Keep one only where it changes a decision (for example a real availability status).

### Rule 7: Cut purely decorative icons

Icons that add visual noise without meaning go.

- **Why its absence reads as slop:** a generic icon above every feature heading is template filler.
- **Detect:** if removing the icon loses no information, it is decorative.
- **Fix:** remove it, or replace it with something that carries information: a real product detail, a number, a diagram.

### Rule 8: Enforce one accent color across the entire page

- **Why its absence reads as slop:** several accent colors compete, and nothing reads as the most important thing.
- **Detect:** a single accent hue across all interactive and highlighted elements in computed styles.
- **Fix:** map every highlight to `--ray-accent`. Convert the rest to the neutral or to tints derived from the base.

### Rule 9: Pick one clear primary action (CTA) per viewport or section

- **Why its absence reads as slop:** two filled buttons side by side ask the reader to choose before they understand the offer.
- **Detect:** at any scroll position only one filled, accent-colored button is visible. Others are secondary or text style.
- **Fix:** keep one primary action per section. Demote the rest to outline or text links.

### Rule 10: Name the actual offer clearly up front in the hero headline

- **Why its absence reads as slop:** abstract headlines ("Reimagine what's possible") could sit on any site.
- **Detect:** a stranger who reads only the headline and subhead can say what it is, who it is for and what they get.
- **Fix:** rewrite the headline as product + audience + outcome. Put supporting specifics in the subhead.

### Rule 11: Use solid text colors

No gradient-clipped display text.

- **Why its absence reads as slop:** gradient headlines are a template default and reduce legibility.
- **Detect:** no `background-clip: text` (or its utility-class equivalent) on headings.
- **Fix:** set headings in the neutral or the base color. Use the accent for a single word at most, as a solid color.

### Rule 12: Simplify and limit competing type styles, weights and sizes

- **Why its absence reads as slop:** many styles mean no hierarchy was chosen.
- **Detect:** at most two families, three weights and about six sizes per page.
- **Fix:** define a type scale as tokens and map every text element to a step on it.

### Rule 13: Align related elements on a strict visual grid

- **Why its absence reads as slop:** near-misses in alignment read as carelessness even when the viewer cannot name the cause.
- **Detect:** related edges and baselines share grid lines. Spacing values come from one scale.
- **Fix:** place content on a 12-column grid and replace arbitrary spacing values with scale tokens.

### Rule 14: Hide internal labels, debug tags and system metadata from the UI

- **Why its absence reads as slop:** leaked scaffolding shows the page was never reviewed as a finished thing.
- **Detect:** no IDs, environment names, component names, version stamps, placeholder text or "Section 2" labels are visible.
- **Fix:** remove them from the rendered output. Keep them in code comments or developer tooling.

### Rule 15: Make copy concrete and specific

Replace vague marketing filler with real specs.

- **Why its absence reads as slop:** filler adjectives are interchangeable between products, so they carry no information.
- **Detect:** each sentence would be true only of this product.
- **Fix:** replace each adjective with a spec, a number or a named capability. See the banned-filler list in Part 4.

### Rule 16: Replace vanity metrics with meaningful, verifiable numbers

- **Why its absence reads as slop:** "10x faster" and "99% satisfaction" with no source are unverifiable and unpersuasive.
- **Detect:** each number has a unit and a source, and bears on the buyer's decision.
- **Fix:** use measured values with their conditions ("exports a 400-page report in 6 seconds"). Where no real number exists, use a marked placeholder and list it as a needed input.

### Rule 17: Group related content tightly through proximity

Use proximity instead of extra borders.

- **Why its absence reads as slop:** borders around everything flatten the hierarchy and add clutter.
- **Detect:** related items sit closer to each other than to unrelated ones. Dividers are the exception.
- **Fix:** tighten spacing inside groups, widen it between groups, and remove borders that are no longer needed.

### Rule 18: Back claims with concrete evidence

Close-up visuals, specs, demos, proof.

- **Why its absence reads as slop:** an unsupported claim is indistinguishable from every competitor's claim.
- **Detect:** every claim sits next to its proof.
- **Fix:** pair each claim with a product close-up, a spec table, a demo, a data point or a named customer.

### Rule 19: Reveal secondary details on demand

Progressive disclosure, accordions, drawers.

- **Why its absence reads as slop:** showing everything at once buries the decision the page is asking for.
- **Detect:** the default view carries only what is needed to decide.
- **Fix:** move secondary detail into accordions, drawers, tabs or tooltips, and make sure each is keyboard-operable.

### Rule 20: Pick a distinctive, memorable brand or product name

- **Why its absence reads as slop:** generic compound names blend into the category and are hard to search for.
- **Detect:** pronounceable, searchable, not a generic suffix or "AI" compound.
- **Fix:** propose alternatives with a one-line rationale. If the name is already fixed, raise this as a recommendation only and do not change it.

### Audit procedure

Score all 20 rules as pass or fail. Record evidence for each: a screenshot or a file and line. The gate is 20 out of 20, or a documented exception the user has accepted.

---

## Part 2: The 3-color brand palette formula

**Formula: `Dark Base + Clean Neutral + 1 Bold Accent`.**

Never ship a flat two-tone dark-and-white site. Inject a single high-contrast accent for CTAs and focal highlights. Two tones give structure but no focal point; the third color tells the eye where to go.

### Reference systems

| System | Dark base | Clean neutral | Bold accent |
|---|---|---|---|
| Organic / Landscaping | Emerald `#1F5C4E` | White `#FFFFFF` | Tangerine `#F08C28` |
| Technical / Trades / Service | Ink Navy `#181F2D` | Pearl White `#F0F1F4` | Electric Coral `#FF5A4E` |
| Industrial / High-Contrast Bold | Jet Black `#0B0B0C` | Smoke Grey `#A8A8B3` | Cherry Red `#C41B3E` |

### Roles and proportions

- Roughly 60% base, 30% neutral, 10% accent by area.
- The accent is reserved for the primary CTA, focal highlights and key data points.
- The accent is never used for body text or large fills.

### Tokens

Deliver the palette as three tokens and derive everything else from them:

```css
:root {
  --ray-base: #181F2D;
  --ray-neutral: #F0F1F4;
  --ray-accent: #FF5A4E;
  /* derived, no new hues */
  --ray-surface: color-mix(in srgb, var(--ray-base) 92%, var(--ray-neutral));
  --ray-border: color-mix(in srgb, var(--ray-neutral) 16%, transparent);
  --ray-text-muted: color-mix(in srgb, var(--ray-neutral) 68%, var(--ray-base));
}
```

Surfaces, borders and muted text come from mixing the base and the neutral or from opacity. Do not add new hues. Semantic colors for success, warning and error states are allowed in product UI where they carry meaning, but they never appear as decoration.

### Contrast is part of the formula

WCAG 2.2 AA: 4.5:1 for body text, 3:1 for large text (24px and above, or about 18.7px bold and above) and for interface components. Compute it. Do not eyeball it.

Computed ratios for the reference systems (recompute for any derived palette):

| Pair | Organic | Technical | Industrial |
|---|---|---|---|
| Neutral text on base | 7.78 | 14.61 | 8.35 |
| Accent on base | 3.14 | 5.36 | 3.35 |
| Accent on neutral | 2.47 | 2.72 | 2.50 |
| White label on accent | 2.47 | 3.08 | 5.88 |
| Base-color label on accent | 3.14 | 5.36 | 3.35 |
| Jet Black `#0B0B0C` label on accent | 7.95 | 6.39 | 3.35 |

What follows from the numbers:

- Tangerine and Electric Coral buttons need a dark label for normal-size text. White fails on both.
- Cherry Red buttons take a white label.
- No accent passes as text on its light neutral. On light sections the accent appears as a fill with a passing label, or on large display elements only.
- Tangerine on Emerald and Cherry Red on Jet Black pass only at the 3:1 level, so use them for large text, icons and component boundaries, not body-size text.

### Choosing a system

- Pick the reference system whose industry matches.
- For an industry not covered, derive a new trio by the same formula (one dark base, one clean neutral, one saturated accent that is roughly opposite the base in hue) and explain the choice in one line.
- For a project with an existing brand, map its colors into the three roles. Do not replace them.

---

## Part 3: The 3-layer hero composition stack

**Stack: `Base → Layer → Atmosphere/Motion`.** Build hero visuals in three deliberate passes.

- **`01 BASE`:** the core dark canvas and the primary focal subject or geometry (for example an indigo dot ring, a black-and-lime grid, a macro eye).
- **`02 LAYER`:** a secondary accent or structural detail (for example a mint highlight, a light stream with a frosted glass panel, floating code or water telemetry lines).
- **`03 ATMOSPHERE / MOTION`:** depth, air and emotional tension (for example a soft blue haze for spatial air, directional motion and flow so steps feel live, a red storm or rain glow for drama).

A hero with only a base is a wallpaper. Adding the layer gives it structure and a reason to look closer. Adding atmosphere gives it depth and mood. Skipping a pass is what makes a hero feel flat.

### Worked composition A: dot ring

| Pass | Element | Contribution | Lost if removed |
|---|---|---|---|
| 01 BASE | Indigo dot ring on a dark canvas | A single focal geometry that anchors the headline | The page has no subject |
| 02 LAYER | Mint highlight on one arc of the ring | Direction and a second point of interest; shows which part matters | The ring becomes a static logo |
| 03 ATMOSPHERE | Soft blue haze behind and through the ring | Spatial air: the ring sits in a volume, not on a plane | The hero looks like a flat vector |

### Worked composition B: lime grid

| Pass | Element | Contribution | Lost if removed |
|---|---|---|---|
| 01 BASE | Black-and-lime grid | Technical structure and a sense of system | Nothing organizes the space |
| 02 LAYER | Light stream crossing a frosted glass panel | A product surface and a material contrast with the grid | The grid is only a pattern |
| 03 MOTION | Directional motion and flow along the stream | Steps feel live; the eye is led toward the CTA | The scene reads as a still screenshot |

### Worked composition C: macro eye

| Pass | Element | Contribution | Lost if removed |
|---|---|---|---|
| 01 BASE | Macro eye on a dark canvas | An immediate human focal subject | No emotional entry point |
| 02 LAYER | Floating code or water telemetry lines | Meaning: the eye is observing or being measured | The image is a stock close-up |
| 03 ATMOSPHERE | Red storm or rain glow | Drama and tension | The scene is clinical and inert |

### Hero rules

- The headline and the primary CTA stay legible over all three layers. Check contrast against the lightest region behind the text.
- The atmosphere pass is where motion lives. It needs a static first frame and a reduced-motion state.
- Indigo in composition A is a deliberate single hue, which is consistent with Rule 2.

---

## Part 4: Typography, layout, copy, evidence, states and accessibility

### Typography

- One display face and one text face, with an optional monospace for data.
- A scale of about six sizes on a consistent ratio. Example at ratio 1.25: 16, 20, 25, 31, 39, 49px.
- Three weights at most.
- Body text at 16 to 18px with line height 1.5 to 1.7 and a measure of 60 to 75 characters.
- Display line height 1.0 to 1.15.
- Tabular numerals for data, prices and tables.
- The display face is chosen deliberately. A default sans used without a reason is a slop signal. State the reason for the choice in the plan.
- Load at most two families and four font files, with `font-display: swap` and preloading for the display face.

### Layout

- A 4/8px spacing scale (4, 8, 12, 16, 24, 32, 48, 64, 96, 128).
- A 12-column grid with consistent gutters.
- One radius scale (for example 4, 8, 16) used consistently.
- Restrained shadows: at most two elevation levels, and none on elements that sit flat on the base.
- Card nesting depth of one.
- Check layouts at 390, 768 and 1440px wide, and confirm no horizontal scroll at 320px.

### Copy

- The headline states what it is, who it is for and the outcome.
- CTA labels are a verb plus an object: "Start a 14-day trial", not "Get started".
- Banned filler. Replace each with a spec or a number: "revolutionary", "seamless", "next-generation", "unlock", "supercharge", "elevate", "cutting-edge", "game-changing", "effortless", "world-class", "all-in-one", "powerful", "innovative".
- One idea per sentence. Sentence case for headings.

### Evidence

- Every claim maps to proof: a close-up, a spec, a demo, a data point or a named customer.
- Never invent testimonials, customer logos, metrics or user counts. Fabricated proof is a legal and reputational risk, not a styling shortcut.
- When real numbers are not available, use a clearly marked placeholder (for example `[METRIC NEEDED: median export time]`) and list it as an input the user must supply.

### States and accessibility

- Every interactive component has hover, focus-visible, active and disabled states.
- Every data view has loading, empty and error states.
- Full keyboard operation with a visible focus indicator and a logical tab order.
- Touch targets of at least 24×24 CSS px, and 44×44 on touch-first layouts.
- Semantic landmarks (`header`, `nav`, `main`, `footer`), one `h1`, and headings in order.
- Alt text on meaningful images, empty alt on decorative ones.
- A `prefers-reduced-motion` path for anything that moves.

---

## Budgets and constraints

| Item | Limit |
|---|---|
| Accent area per viewport | About 10% |
| Accent hues | 1 |
| Filled primary CTAs visible at once | 1 |
| Top-level nav items | 5 plus one CTA |
| Font families | 2, plus optional mono |
| Font weights | 3 |
| Type sizes | About 6 |
| Body text size | 16 to 18px |
| Measure | 60 to 75 characters |
| Card nesting depth | 1 |
| Text contrast | 4.5:1 body, 3:1 large text and UI components |
| Touch target | 24×24 CSS px minimum, 44×44 on touch-first layouts |
| Hero image weight | 300KB or less in a modern format, with explicit dimensions |
| Core Web Vitals | LCP 2.5s or less, INP 200ms or less, CLS 0.1 or less |

---

## Gates

1. The 20-rule audit scores 20 out of 20, or each failure has a documented exception accepted by the user.
2. Exactly three palette role tokens are defined (`--ray-base`, `--ray-neutral`, `--ray-accent`). No other hue appears in computed styles apart from derived tints and meaningful semantic state colors.
3. The accent is not used for body text or large fills.
4. Every text and background pair meets 4.5:1 (body) or 3:1 (large text and UI components), computed and recorded.
5. At 390, 768 and 1440px, no viewport shows more than one filled accent CTA.
6. No `background-clip: text` on headings, and no purple-to-indigo or purple-to-pink gradient anywhere.
7. Type uses at most two families plus optional mono, three weights and about six sizes, with body text at 16 to 18px.
8. All spacing values come from the spacing scale, and all radii from one radius scale.
9. No card is nested inside a card.
10. The hero has an identifiable base, layer and atmosphere pass, and a static first frame.
11. The hero headline names the offer, the audience and the outcome.
12. Every testimonial, logo and metric traces to a source or is a marked placeholder listed as a needed input.
13. Every interactive component has hover, focus-visible, active and disabled states, and every data view has loading, empty and error states.
14. Every interactive element is reachable and operable by keyboard with a visible focus indicator.
15. Touch targets meet the minimum sizes.
16. A `prefers-reduced-motion` path exists for all motion.
17. No horizontal scroll at 320px, and the layout holds at 390, 768 and 1440px.
18. No internal labels, debug tags, placeholder text or system metadata are visible.

---

## Worker injection block

Paste the block below into any UI worker brief, then add the project's own token values and decisions.

```text
RAY DESIGN RULES (anti-slop). Your output is audited against every line.

THE 20 UNSLOP RULES
1. Cohesive, art-directed imagery only (one lighting direction, grade, treatment). No generic stock or unedited AI images.
2. No purple/indigo or purple/pink gradient washes. A single deliberate hue is fine.
3. No duplicate nav links. Five or fewer top-level items plus one CTA.
4. No nested cards or wrapper containers that neither group nor separate.
5. Imagery blends into the background (matched color, mask, fade or full bleed). No boxy cutouts.
6. No fake, misleading or decorative badges and pills.
7. No purely decorative icons.
8. One accent color across the whole page.
9. One filled primary CTA per viewport or section.
10. The hero headline names the offer: what it is, who it is for, what they get.
11. Solid text colors. No background-clip: text on headings.
12. At most two type families, three weights, about six sizes.
13. Related elements align to a strict grid. Spacing from one scale.
14. No internal labels, debug tags, version stamps or placeholder text in the UI.
15. Concrete copy. Replace filler adjectives with specs.
16. Meaningful, verifiable numbers with unit and source. No vanity metrics.
17. Group by proximity, not borders.
18. Every claim sits next to its proof.
19. Secondary detail is revealed on demand (accordion, drawer, tab, tooltip).
20. Distinctive product name. If already fixed, do not change it.

PALETTE: Dark Base + Clean Neutral + 1 Bold Accent, as tokens --ray-base, --ray-neutral, --ray-accent.
About 60/30/10 by area. Accent only for the primary CTA, focal highlights, key data points.
Never accent for body text or large fills. Derive surfaces, borders and muted text from base and neutral. No new hues.
Contrast, computed: 4.5:1 body text, 3:1 large text and UI components.

HERO: three passes. 01 BASE (dark canvas + focal subject), 02 LAYER (secondary accent or structural detail),
03 ATMOSPHERE/MOTION (depth, air, tension). Static first frame. Headline and CTA legible over all layers.

TYPE: one display face, one text face, optional mono. Body 16-18px, line height 1.5-1.7, measure 60-75ch.
Display line height 1.0-1.15. Tabular numerals for data.
LAYOUT: 4/8px spacing scale, 12-column grid, one radius scale, restrained shadows, card depth 1.
COPY: CTA = verb + object. Banned: revolutionary, seamless, next-generation, unlock, supercharge, elevate,
cutting-edge, game-changing, effortless, world-class, all-in-one, powerful, innovative.
EVIDENCE: never invent testimonials, logos, metrics or user counts. Use a marked placeholder
[METRIC NEEDED: ...] and report it.
STATES: hover, focus-visible, active, disabled on every control. Loading, empty, error on every data view.
A11Y: full keyboard operation, visible focus, landmarks, alt text, targets 24x24 CSS px minimum
(44x44 on touch-first layouts), prefers-reduced-motion path.
RESPONSIVE: verify at 390, 768, 1440px. No horizontal scroll at 320px.

Before reporting, check your work against each line above and list any rule you could not meet, with the reason.
```
