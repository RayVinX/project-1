# MCP workflows and handoffs

## Header

**Governs:** two things. First, pipelines that produce imagery and video through external creative tools connected over MCP (Higgsfield MCP, Seedance 2.5, Blender camera paths, floor-plan-to-walkthrough). Second, the discipline for handing work to worker subagents and for keeping a run moving without false stops.

**Loaded when:** the request involves AI image or video generation, Higgsfield, Seedance, Blender, architectural or product walkthroughs or floor plans, and on every run that dispatches workers.

**How the supervisor uses it:** in planning, to design asset pipelines against the tools that are actually connected. In dispatch, as the source of the worker brief template, the dispatch board and the status vocabulary. In verification, to audit the gates below.

## Contents

1. Part 1: External creative and MCP tool pipelines
2. Architectural / product walkthrough pattern
3. Part 2: Multi-agent swarm handoff and anti-deadlock discipline
4. Worker brief template
5. Worked example brief
6. Fix brief template
7. Dispatch board
8. Session handoff: `.ray/PLAN.md`
9. Budgets and constraints
10. Gates
11. Worker injection block

---

## Part 1: External creative and MCP tool pipelines

When a project needs photorealistic imagery, video walkthroughs or bespoke visual assets, plan the integration with connected MCP creative servers: for example **Higgsfield MCP** with **Seedance 2.5**, or whatever model and version the connected server actually exposes.

### Discover, do not assume

- Check which MCP servers and tools are connected in the current session before planning around any of them.
- Never invent a tool name or parameter. Read the tool's own schema and use what it declares.
- If the server is missing, plan the pipeline, state the missing connector once as a blocker, and continue with clearly labeled, correctly sized placeholders.
- Placeholders are never presented as finished assets. Each one is labeled in the file name and in the asset manifest, and listed in the final report.

### Generation costs credits

- State the planned number of generations before a batch.
- Generate one test asset first and check it against the art direction: subject, composition, lighting, palette, artifacts.
- Run the rest only after the test passes. If it fails, revise the brief, not the batch size.
- Spending credits is a real blocker in the sense of the anti-deadlock rules: if the user has not asked for generation, state the planned spend once and continue with everything else.

### Asset brief format

Write one brief per asset or per consistent set:

| Field | Content |
|---|---|
| Subject | What is shown, concretely |
| Composition | Framing, focal point, negative space for text |
| Camera and lens | Angle, focal length, depth of field |
| Lighting | Direction, quality, color temperature |
| Palette | The project's three color tokens, by hex value |
| Mood | Two or three specific words |
| Aspect ratio | For each placement (for example 16:9 hero, 4:5 mobile) |
| Resolution | Final pixel size and the 2x variant |
| Negative constraints | No text artifacts, no extra limbs, no invented logos, no watermark |
| Consistency references | Seed and reference images shared across the set |
| File naming | `<project>-<placement>-<variant>-<width>w.<ext>` |
| Delivery formats | AVIF or WebP for stills; MP4 (H.264) plus WebM for video; a poster frame for every video |
| Size budgets | Hero still 300KB or less; hero video 4MB or less, muted, looping, inline |

### Asset manifest

Record for every asset: file name, placement, tool, model and version, prompt, seed, reference inputs, settings, generation date, and whether it is final or a placeholder. The manifest is what makes any asset reproducible and replaceable.

### Rights

- No real person's likeness without consent.
- Check the generation tool's license terms for commercial use before an asset ships.
- No third-party logos, trademarks or recognizable copyrighted characters.
- Record the rights check in the manifest.

---

## Architectural / product walkthrough pattern

Ingest 2D floor plans + a Blender camera-path MP4 + start and end room keyframe stills → drive video generation with locked layout, materials and lighting → embed the resulting interactive walkthrough into a minimalist showcase site.

### Step 1: Inputs

- The floor plan with its scale and a labeled list of rooms.
- A Blender previsualization render along a camera spline. Note the frame rate, focal length, eye height and travel speed, because the generated video inherits them.
- An art-directed start still and end still for each room, with final materials and lighting.
- If a Blender MCP server is connected, the camera path can be authored through it. Otherwise ask the user to export with these settings: H.264 MP4, 1920 by 1080, 24 or 30fps constant, focal length 18 to 24mm, eye height about 1.6m, travel speed about 1 metre per second, constant speed along the path, simple greybox materials and flat lighting. Record the frame number where each room starts and ends.

### Step 2: Segment

- One clip per room or path segment.
- Each clip is driven by its start frame, its end frame, the matching section of the camera-path reference, and a prompt that locks layout, materials and lighting.
- Keep each clip within the length the connected model supports.

### Step 3: Continuity

- The end frame of one segment is the start frame of the next.
- One color grade across all segments.
- The same material and lighting description in every prompt, word for word.

### Step 4: Quality check

Compare each clip with the floor plan and reject it for any of these:

- Geometry drift: doors, windows or walls in the wrong place.
- Material flicker or materials changing between frames.
- Straight lines that bend.
- Lighting jumps within a clip or across a cut.
- Objects appearing or disappearing.

Regenerate failures. Record each attempt in the manifest.

### Step 5: Assemble

- Stitch the segments in path order and apply the grade.
- Encode web-ready files: MP4 (H.264) and WebM, with a poster frame per room.
- Export one still per room for the reduced-motion gallery.

### Step 6: Embed

- A minimalist showcase site: the video is the content, and the interface stays out of its way.
- Room navigation tied to the video timeline. A floor-plan minimap works well: selecting a room seeks to its timestamp, and the current room is highlighted as the video plays.
- Keyboard controls for play, pause, previous room and next room.
- Captions or a text description for each room.
- A stills gallery as the reduced-motion alternative.
- The video does not autoplay with sound, and it loads after first paint behind its poster.

---

## Part 2: Multi-agent swarm handoff and anti-deadlock discipline

### Planning and execution are separate states

- Explicitly separate chat-mode planning from build-mode execution. A plan describes what will be built. Execution builds it. Say which state the run is in.
- Never claim code was built when it was only planned.
- Never ask the user to tap an approval button that does not exist. If the interface offers no approval control, there is nothing to approve: take the next step.

### What every handoff must include

Every swarm task handed to a worker subagent must include:

- **(a)** exact scope and files owned,
- **(b)** the injected `/ray` rules, tokens and checklists,
- **(c)** explicit non-goals, and
- **(d)** the concrete verification commands and criteria the supervisor will check on completion.

The nine-part template below is the full form of those four requirements.

### Status vocabulary

Use these five states and no others, in the dispatch board and in every report:

| State | Meaning |
|---|---|
| Planned | In the plan, not yet started |
| Dispatched | A worker is working on it |
| Reported | The worker says it is done; not yet audited |
| Verified | The supervisor checked it and the gates passed |
| Blocked | Waiting on something named |

### Escalation rule for workers

When a worker is blocked, or when the brief conflicts with what is in the repository, the worker stops and reports. It does not guess, and it does not widen its scope. A wrong guess costs a fix round; a clear report costs one message.

### Anti-deadlock rules for the supervisor

- If the next step is unblocked, take it.
- If there is a sensible default, take it and state it in one line.
- State each real blocker once: what is needed, why, and where to provide it. Then continue every workstream that does not depend on it.
- A worker's report is a claim. Verify it before changing a status to Verified.
- If the same gate fails three fix rounds in a row, re-plan the workstream instead of dispatching a fourth identical fix.

---

## Worker brief template

Every brief has these nine parts, in this order.

```text
1. MISSION AND CONTEXT
   What is being built, for whom, and where this piece fits in the whole.
   The current state of the repository as it concerns this task.

2. SCOPE AND FILES OWNED
   Exactly what to build.
   The files and folders this worker owns and may create or edit. Nothing else.

3. INPUTS AND CONTRACTS
   Design tokens, shared types, API schema, database schema and any other contract
   this work must conform to, given in full or by exact file path.

4. INJECTED /ray RULES
   The worker injection block of every module that applies, pasted verbatim.
   The project-specific tokens and decisions.
   The absolute path of each full reference file, with the instruction to read it before starting.

5. NON-GOALS
   What not to build. Files and areas not to touch.

6. CONSTRAINTS
   No new dependencies without listing them and the reason.
   No secrets in code. No commits or pushes unless this brief says so.
   If blocked, or if the brief conflicts with the repository, stop and report.
   Do not guess and do not widen scope.

7. ACCEPTANCE CRITERIA
   The observable conditions that make this work done, each one checkable.

8. VERIFICATION COMMANDS
   The exact commands to run before reporting, and what each should output.

9. REPORT FORMAT
   - Files changed, with a one-line summary each.
   - Commands run, with their real output.
   - Deviations from this brief, with the reason.
   - Open risks.
   - Anything not verified, marked UNVERIFIED.
```

---

## Worked example brief

A complete brief for one realistic workstream: the hero section of a landing page for a landscaping company. The injected block is a copy of the design module's block at the time of writing. Always paste the current block from the module file.

```text
1. MISSION AND CONTEXT
   You are building the hero section of the landing page for Fernline, a residential landscaping
   company serving homeowners in one metropolitan area. The page's job is to get a visitor to book
   a free on-site design visit. The repository is a Next.js app with Tailwind. The design tokens and
   the page shell already exist. Other workers are building the services section and the booking
   form in parallel. You are building only the hero.

2. SCOPE AND FILES OWNED
   Build the hero: headline, subhead, one primary CTA, one secondary text link, and a three-layer
   hero visual with a static first frame.
   You own and may create or edit only:
   - src/components/hero/Hero.tsx
   - src/components/hero/HeroVisual.tsx
   - src/components/hero/hero.module.css
   - src/components/hero/Hero.test.tsx

3. INPUTS AND CONTRACTS
   - Tokens: src/styles/tokens.css. Use --ray-base (#1F5C4E), --ray-neutral (#FFFFFF),
     --ray-accent (#F08C28) and the derived tokens defined there. Do not add tokens.
   - Type scale and spacing scale: defined in tokens.css. Use the existing steps only.
   - The CTA links to /book. The secondary link scrolls to #services.
   - Hero image: public/img/fernline-hero-1600w.avif (and the 800w variant), already art-directed.
   - Copy, final:
     Headline: "Garden design and build for homes in Greater Portland"
     Subhead: "One team from first sketch to final planting. Fixed-price proposal within 5 working days."
     Primary CTA: "Book a free design visit"
     Secondary link: "See our services"

4. INJECTED /ray RULES
   Read this file in full before starting (the supervisor writes the real absolute path here):
   ~/.claude/skills/ray/references/design-anti-slop.md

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

   PROJECT-SPECIFIC DECISIONS
   - Hero composition: 01 BASE is the emerald canvas with the garden photograph as the focal subject,
     masked so its left edge fades into the base. 02 LAYER is a thin tangerine planting-plan line drawing
     over the lower right of the photograph. 03 ATMOSPHERE is a slow, soft light drift across the
     photograph (CSS only, 20s loop), disabled under prefers-reduced-motion.
   - The CTA is a tangerine fill with a #0B0B0C label. White on tangerine is 2.47:1 and fails.
   - Headline in the neutral color on the base: 7.78:1.

5. NON-GOALS
   - Do not build or edit the navigation, the services section, the booking form or the footer.
   - Do not edit tokens.css, the page shell, package.json or any file outside src/components/hero/.
   - Do not add WebGL, a canvas, or any animation library. The atmosphere pass is CSS only.
   - Do not change the copy.

6. CONSTRAINTS
   - No new dependencies.
   - No secrets in code. Do not commit or push.
   - If the tokens file or the hero image is missing or different from what this brief describes,
     stop and report. Do not guess and do not widen scope.

7. ACCEPTANCE CRITERIA
   - Exactly one filled accent button is visible in the hero at 390, 768 and 1440px.
   - The headline is the page's single h1 and uses a solid color.
   - The photograph has no visible rectangular edge against the base.
   - All three hero layers are present, and the hero is complete as a static frame with CSS animation off.
   - The CTA and the link are reachable by keyboard with a visible focus indicator.
   - The CTA is at least 44px tall at 390px wide.
   - No horizontal scroll at 320px.
   - The image has explicit width and height and meaningful alt text.

8. VERIFICATION COMMANDS
   Run each and paste the real output:
   - npm run lint
   - npm run typecheck
   - npm test -- src/components/hero
   - npm run build
   - grep -rn "background-clip" src/components/hero   (expect no matches)
   - grep -rnE "purple|indigo|violet|fuchsia" src/components/hero   (expect no matches)

9. REPORT FORMAT
   - Files changed, with a one-line summary each.
   - Commands run, with their real output.
   - Deviations from this brief, with the reason.
   - Open risks.
   - Anything not verified, marked UNVERIFIED.
```

---

## Fix brief template

A fix brief is narrow. It names one failed gate and nothing else.

```text
FIX BRIEF
Gate violated: <module and gate number, quoted>
Evidence: <file and line, failing command output, or screenshot description>
Expected state: <what passing looks like, concretely>
Files you may edit: <the smallest set that can fix it>
Do not change: <everything that already passed>
Injected rules: <the rule text the gate comes from, verbatim>
Verification: <the command or inspection the supervisor will repeat>
Report: files changed, commands run with real output, anything UNVERIFIED.
```

---

## Dispatch board

The board is a table with these columns: ID, workstream, worker type, files owned, depends on, gates, status.

| ID | Workstream | Worker type | Files owned | Depends on | Gates | Status |
|---|---|---|---|---|---|---|
| W1 | Design tokens | general-purpose | `src/styles/tokens.css` | none | Design 2, 4, 7, 8 | Verified |
| W2 | Hero section | general-purpose | `src/components/hero/*` | W1 | Design 1, 5, 6, 10, 11, 14 to 17 | Dispatched |
| W3 | Services section | general-purpose | `src/components/services/*` | W1 | Design 1, 9, 12, 13 | Dispatched |
| W4 | Booking form and API route | general-purpose | `src/components/booking/*`, `src/app/api/book/*` | W1 | Design 13 to 15; Security 2, 5, 6, 14, 15, 17 | Planned |

Rules for the board:

- No two workstreams that run at the same time may list the same file.
- Workstreams that produce shared contracts (tokens, types, schemas) come first and run alone.
- The "depends on" column decides order. Everything with no unmet dependency can run in parallel.
- Update the status on every change, using only the five states.

---

## Session handoff: `.ray/PLAN.md`

`.ray/PLAN.md` carries the plan, the board and the gate status, so a later `/ray` in a new session can resume without the user re-explaining. Write it when the work spans several workstreams or more than one session. Structure:

```text
# Plan: <project and goal>
Updated: <date and time>

## Goal and success criteria
## Decisions made (each with its one-line reason)
## Modules loaded
## Tokens and contracts (or the paths where they live)
## Dispatch board
## Gate status (gate, Pass / Fail / Not evaluated, evidence)
## Blockers (each stated once: what, why, where to provide it)
## Accepted risks
## Next step
```

---

## Budgets and constraints

| Item | Limit |
|---|---|
| Concurrent workers | 6 by default; more only when the user agrees |
| Fix rounds per gate | 3, then re-plan |
| Test generations before a batch | 1, checked against the art direction |
| Hero still | 300KB or less, AVIF or WebP, with a 2x variant |
| Hero video | 4MB or less, muted, looping, inline, with a poster |
| Walkthrough previsualization | 1920 by 1080, 24 or 30fps, constant speed |
| Blocker statements | Once each |
| Clarifying questions | 3 at most, in one message |

---

## Gates

1. Connected MCP servers and tools were discovered and listed before any plan named a tool.
2. No tool name or parameter appears in a plan or brief that is not in the connected tool's own schema.
3. The planned number of generations was stated before any batch, and one test asset was generated and checked first.
4. Every generated asset has a manifest entry with prompt, seed, model, settings and rights check.
5. No placeholder is presented as a finished asset, and every placeholder is labeled and listed in the report.
6. Delivered assets meet their format and size budgets, and every video has a poster frame.
7. In a walkthrough, each segment's start frame is the previous segment's end frame, and every clip passed the quality check against the floor plan.
8. The walkthrough embed has room navigation tied to the timeline, keyboard controls, captions and a stills alternative for reduced motion.
9. Every worker brief contains all nine parts.
10. No two workstreams dispatched at the same time own the same file.
11. The dispatch board is current and uses only the five status states.
12. Nothing is marked Verified without supervisor evidence: a diff read, a command run or a screenshot inspected.
13. No message asks the user to approve through a control that does not exist.
14. Each blocker was stated once, and unblocked work continued.
15. For work spanning workstreams or sessions, `.ray/PLAN.md` reflects the current plan, board and gate status.

---

## Worker injection block

Paste the block below into every brief. For asset-generation workers, add the asset brief and the manifest location.

```text
RAY HANDOFF RULES. Your output is audited against every line.

SCOPE
- Edit only the files this brief says you own. Do not touch anything else.
- Build only what the brief asks for. The non-goals are binding.
- If you are blocked, or the brief conflicts with what is in the repository, stop and report.
  Do not guess and do not widen scope.

HONESTY
- Report what you actually did. Paste real command output, not a summary of what it should say.
- Mark anything you could not verify as UNVERIFIED.
- Never describe planned work as done.
- List every deviation from the brief, with the reason.

CONSTRAINTS
- No new dependencies without listing them and the reason.
- No secrets in code. No commits or pushes unless the brief says so.
- Do not disable a test, a lint rule or a security control to make something pass.

ASSET GENERATION (when the brief includes it)
- Use only the tools and parameters in the connected tool's own schema. Do not invent any.
- Generate one test asset and check it against the art direction before running a batch.
- Stay within the stated number of generations. Stop and report if more are needed.
- Record prompt, seed, model, settings and rights check for every asset in the manifest.
- Label placeholders as placeholders in the file name and the manifest. Never present one as final.
- No real person's likeness, third-party logos or copyrighted characters.
- Deliver the formats and sizes in the brief, with a poster frame for every video.

REPORT FORMAT
- Files changed, with a one-line summary each.
- Commands run, with their real output.
- Deviations from the brief, with the reason.
- Open risks.
- Anything not verified, marked UNVERIFIED.
```
