# Reference analysis — meermohsin.me

Audit of the primary design reference, <https://www.meermohsin.me/>, done on
2026-12-11 for the redesign of Vishnu Bhardwaj's portfolio. It records what the
reference does so Phase 2 can rebuild the **experience** (structure, motion,
timing, easing, interaction) with **Vishnu's own content and original assets**.

## How this was gathered, and how sure each value is

| Source | What it gave | Confidence |
|---|---|---|
| The reference's production JS bundle (`/assets/index-BXnpqJiu.js`, unminified names lost) | Exact GSAP/ScrollTrigger configs, Lenis options, durations, eases, staggers, the work-gallery state machine | **Exact** — copied from code |
| Its CSS (`/assets/index-CLJlWOw8.css`) | Fonts, sizes, colours, positions | **Exact** |
| Reanimate `capture.ts --no-video` inspection | Libraries, canvases, fonts, page height | **Exact** |
| Playwright walk: 1440×900 and 390×844, wheel steps of 0.66 viewport, 1.3 s settle | Screenshots at every step, visible sections, DOM map | **Observed** |
| Screenshots of the intro at fixed times | Loader sequence timing | **Observed, ±300 ms** |

Values marked **(code)** are exact. **(observed)** comes from screenshots.
**⚠ Investigate** means not yet measured: run a Reanimate capture
(`.claude/skills/reanimate`) on that section before building it.

Evidence (git-ignored, local only, because the repo is public and the images
are another person's work): `.reanimate/reference-audit/`
- `contact-sheets/intro.jpg`, `scroll0.jpg`, `scroll1.jpg`, `states.jpg`, `mobile.jpg`
- `desktop/` (47 scroll steps + intro frames + `scroll.json` with DOM map),
  `mobile/` (43 steps), `states/` (menu, contact modal)

To regenerate them in a new session, see “Re-capturing” at the end.

---

## 1. Global system

### Stack (code)
- **Vanilla JS on Vite** (not React). GSAP 3 with **ScrollTrigger, Flip, Observer,
  SplitText** (`new SplitText(el, {types: "lines|words|chars"})`), **Lenis**,
  **three.js r180** (4 WebGL2 canvases), Web3Forms for the contact form.
- Page height: **28,172 px** at 1440×900; **23,294 px** at 390×844.

### Smooth scroll (code)
```js
new Lenis({ duration: 1.2, smoothWheel: true, syncTouch: true, touchMultiplier: 1,
  wheelMultiplier: 1, easing: t => Math.min(1, 1.001 - Math.pow(2, -10 * t)) })
lenis.on('scroll', ScrollTrigger.update)
gsap.ticker.add(t => lenis.raf(t * 1000)); gsap.ticker.lagSmoothing(0)
```
- Lenis is **stopped** until the intro finishes: started after 6 s on a first
  visit, immediately on reload. `history.scrollRestoration = "manual"`; reload
  forces scroll to 0 and calls `ScrollTrigger.refresh()` twice (50 and 150 ms).
- Anchor links use `lenis.scrollTo(target, { duration: 2.5 (1.5 under 768px),
  easing: t => 1 - (1 - t) ** 4 })`.
- Our port: `src/lib/motion-tokens.ts` (`lenisOptions`, `anchorScroll`),
  `src/components/providers/smooth-scroll.tsx`. Deliberate deviation:
  `syncTouch` off (native touch scrolling), and Lenis disabled under reduced motion.

### First visit vs return (code)
`firstVisit = !reload && sessionStorage.loaderPlayed !== "true"`.
First visit: loader plays, then hero elements reveal with **delay 8.5 s**
(cta and face at 9 s). Reload or same session: loader hidden, delays **0.1 s**.

### Colour (code)
| Token | Value | Use |
|---|---|---|
| Black | `#000` | Page background |
| Blood red | `#990000` (`#900`) | Loader, headings, contact modal, script accents, CTA char start colour |
| Hot red | `rgb(214, 4, 7)` | Hero gradient: `linear-gradient(250deg, rgb(214,4,7) 0%, #000 100%)`, tweened in over 3 s |
| Off-white | `#f5f5f5` / `#f1f1f1` | Body text, nav |
| Glass border | `rgba(230,225,225,.486)` + `backdrop-filter: blur(10px)` | “Let’s Connect” pill |

### Typography (code)
| Family (CSS name) | Actual font | Role |
|---|---|---|
| `light-font` | Stack Sans Headline ExtraLight | Marquee (19rem, uppercase), nav (1.1rem, weight 200), hero copy |
| `regular-font` | Stack Sans Headline Regular | Body default, step titles (3rem) |
| `ruthie` | Ruthie (script) | Loader counter (40rem), accent words (“FEEL”, “TOUCH”, “LEGACY”, “Discovery”…), cursor label “VIEW”, numbers |
| NeueMontreal | preloaded `/fonts/NeueMontreal.woff2` | ⚠ Investigate where it is used |

Licensing note for Phase 2: Stack Sans Headline and Ruthie are on Google Fonts
(OFL). Neue Montreal is a commercial typeface: do not copy the reference's
file. Choose our own pairing in the same roles: an ultra-light grotesk for
display and a script accent.

### Typography: measured sizes (Reanimate inspection, 2026-12-11)
The reference sets `html { font-size: 0.8333vw }` at every width, so each size
is a fixed share of the viewport, with a jump at the 800px breakpoint.
Computed styles from `capture.ts --no-video` inspect.json at three viewports
(font-size / weight / line-height):

| Element | 1440 | 768 | 390 |
|---|---|---|---|
| Cinematic title (light-font, caps) | 192px (13.33vw) / 700 / 0.8 | 140.8px (18.33vw) | 71.5px |
| Script accent in that title (ruthie) | 240px (1.25em), tracking −0.05em | 179px | 91px |
| CTA title (regular-font, caps) | 90px (6.25vw) / 100 / 0.79 | 96px (12.5vw) | 48.7px |
| Journal heading | 84px / 400 / 1.0 | 96px | 48.7px |
| Process heading (light, title case) | 60px (4.17vw) / 200 / 1.0 | 51.2px (6.67vw) / 1.1 | 26px |
| Process step title (ruthie) | 72px / 1.2 | 67px | 34px |
| Facts numbers (ruthie) | 120px | 128px | 65px |
| Facts paragraph (regular) | 24px (1.67vw) / 200 | 32px (4.17vw) | 16.2px |
| Services / step paragraphs | 18px / 1.1 | 28.8px | 14.6px |
| Expertise list (light) | 14.4px | 25.6px | 13px |
| Hero paragraph (light) | 13.2px / 1.2, +0.02em | 21.1px | 10.7px |
| Nav links (light) | 13.2–14.4px / 200 / 1.0 | — | — |
| Ledger labels (regular) | 14.4px / 300 | 19.2px | 9.75px |
| Hero marquee (`.rail h4`, caps) | 228px (19rem) | — | — |

Observed in screenshots: caps titles read as medium weight with only slightly
tight tracking; title-case headings read as regular weight at line-height ~1.0.

**How our type system maps onto this** (`src/styles/typography.css`,
specimen at `/typography`). Display sizes keep the reference's vw
proportions; small text is clamped to readable sizes instead of following
the reference's vw root down to 10px on phones or up to 29px on tablets:

| Token / utility | Reference role | Result vs reference (computed, Δ) |
|---|---|---|
| `type-hero` | Cinematic title | 0% at 390 / 768 / 1440 / 1920 |
| `type-section` (+ `type-caps`) | CTA / journal heading | 0% at all four |
| `type-subheading` | Process heading | 0% at all four |
| `type-lead` | Facts paragraph | 0% at all four |
| `type-body` | Services / step copy | 0% at 1440; +9% at 390; −43% at 768 (capped at 1–1.125rem) |
| `type-small` | Nav, hero copy, expertise | +7% at 1440; +21% at 390 (13px floor); −38% at 768 |
| `type-meta` | Ledger, counters, labels | −11% at 1440; +15% at 390; −40% at 768 (0.7–0.85rem) |
| `type-editorial` | Script accent (ruthie) | Instrument Serif italic at 1.05em, not 1.25em: its cap height already matches General Sans |


### Persistent chrome (code + observed)
- **Logo** `.logo-3d`: fixed, top 3%, left 2%, 120×120, a two-sided card (front and
  back images, `perspective: 1000px`). Fades in after the intro.
- **Nav** `nav`: fixed top 2%, right column 33% wide, two `ul` lists (sections,
  socials), 1.1rem light. Each link's chars slide (`yPercent 100 → 0`, stagger
  0.03, 0.8 s power3.out). **Scrolling down hides the link chars**
  (`yPercent 100`, 0.35 s power3.out); scrolling up or 3 s idle brings them
  back. Inside the footer they are forced visible.
- **Ledger bar** `.fixed-bar-ledger`: fixed bottom 1%, full width, words
  “TENSION · IMMERSION · IMPACT” with `+` icons between. The `+` icons rotate
  with scroll delta (`rotation += Δy × 0.3`). Mobile: 3rem.
- **Sound wave** `.sound-follow` (bottom-left bars): opacity 0↔1, 4 s yoyo, power1.inOut.
- **“Let’s Connect” pill** `.cta-connect`: fixed right 2%, bottom 10%, glass.
  **Magnetic**: moves to `(pointer − centre) × 0.2`, 0.4 s power3.out; on leave
  back to 0 with `elastic.out(1, 0.4)`, 0.8 s. **Slides out right** (`x: 300%`,
  0.5 s power3.out) while scrolling down past 100px and returns on scroll up.
  Opens WhatsApp in the reference (ours: email or contact modal).
- **Custom cursor** `.custom-cursor`: 45×45 image following the pointer via
  `left/top` (no easing), hidden on `mouseleave`, desktop (>800px) only, with
  `body { cursor: none }`. ⚠ Our version must keep a visible native cursor
  on focusable elements for accessibility, or not hide the native cursor at all.

---

## 2. Header and navigation
- Layout: logo top-left; two stacked text lists top-right (HOME / ABOUT /
  SERVICES / WORK / BLOG / CONTACT US and TIKTOK / INSTAGRAM / BEHANCE). No bar,
  no background. (observed)
- Interaction: character roll-in on load, hide on scroll down, show on scroll up
  (code, above). Hover: ⚠ Investigate (CSS has `transition: all .3s ease` on `li`).
- **Compact menu** `.menu-2-bar` (two-line icon, shown at ≤800px): opening
  draws `.bar-bgs` panels `scaleX 0→1` from the right (0.8 s, stagger 0.06,
  power4.inOut), then morphs the two lines into an X (rotate ±45°, 0.35 s
  power3.inOut), darkens the logo (`brightness(0)`) and reveals link lines
  (`yPercent 100 → 0`, blur 4px→0, stagger 0.03, 0.8 s power4.out). Closing
  reverses, then wipes the bars out to the left. (code) ⚠ Capture the open state
  at 390px; the desktop capture showed no overlay.
- Mobile: logo top-left, two-line menu icon top-right. (observed)

## 3. Intro / loading (first visit only)
Sequence at 1440×900 (observed, ±300 ms; uniforms and timeouts from code):

| t (from load) | What happens |
|---|---|
| 0 → ~2.5 s | Full-screen `#990000` field, a 3-digit counter **000 → 100** in Ruthie script, 40rem, black, centred. Small caps line “CLICK ANYWHERE TO ACTIVATE THE EXPERIENCE”. |
| ~2.5 s | Counter at 100 fades. |
| 2.9 s | WebGL transition shader: `uTransition 0 → 1`, **3 s, power2.inOut**, border colour `#990000`. Reads as a red smoke burn revealing black. Then the canvas is disposed and `sessionStorage.loaderPlayed = "true"`. |
| ~4 – 6 s | Black, smoke at the top edge. |
| click | Activates the experience (sound). ⚠ Investigate the audio behaviour; our version should not autoplay audio. |
| +200 ms after click | Red 3D emblem (the statue/emblem model) appears centred on black, with a glowing red point. |
| ~8.5 s (code delay) | Hero reveals: face image `y → 0, scale → 1, brightness 0 → 1` over **3.5 s**; marquee rows `y: 100% → 0` over **2 s**; hero paragraph and role lines split into lines, `yPercent 100 → 0, opacity 0 → 1, blur 4px → 0`, **1.5 s power3.out**, stagger 0.01 / 0.03; hero background gradient tweens in over 3 s. |
| 9 s | Ledger `+` icons scale/rotate in (1 s power3.out); “Let’s Connect” fades in. |

Reduced motion: the reference has no reduced-motion path. Ours must skip the
loader and show the hero at rest.

## 4. Hero (`.hero-section-home`, 100vh)
- **Layout (code):** paragraph top 21%, left 3%, max 35ch, 1.1rem light; role
  list (“VISUAL STORYTELLER / UI/UX DESIGNER / 3D WEB DEVELOPER”) right 3%,
  top 70%, 1.2rem, right-aligned; portrait `.my-face-animate` full-viewport,
  right-aligned, image 110% height, bottom `.shade` gradient 55vh.
- **Marquee (code):** `.rail h4`, **19rem** light uppercase, single line
  “IT WAS ALWAYS GOING TO BE THIS WAY.”, passing over the portrait and behind the
  emblem. A GSAP horizontal loop (`horizontalLoop`, `repeat: -1`, paddingRight 30).
  **Scroll-velocity coupling** via `Observer.onChangeY`: timeScale jumps to
  ±6.25 (direction follows scroll) over 0.2 s, then eases back to ±1 over 1 s
  after 0.3 s.
- **3D emblem** (three.js, fixed canvas `.roman-statue-viewer`): follows the pointer
  (`rotation ≈ pointer × 0.08 / 0.12`, `position ≈ pointer × 0.2`, 0.8 s
  power3.out); rotates `y: 10π` across the scroll range `top top → 900% top`
  (scrub). It recurs through the page (about, process, footer).
- **Background:** black → `linear-gradient(250deg, rgb(214,4,7), #000)`.
- **Mobile (observed):** portrait and marquee stack; paragraph above; emblem centred.

## 5. About (`#about`, ~1,215 px) and facts (`.facts-figure-container`, 2,250 px)
- **Cinematic title** “THIS WILL *FEEL* DIFFERENT” (red, “FEEL” in Ruthie):
  each letter `opacity 0 → 1, scale 0.5 → 1`, origin 50% 100%, **1.2 s
  power3.out, stagger 0.05 from random**, trigger `top 50%`. (code)
- **Cinematic paragraph** (red, uppercase): words `opacity 0, y 50, blur 2px →
  rest`, **3 s power4.out, stagger 0.05 random**, trigger `top 85%`, once. (code)
- **Section breaks:** full-width flame/ink images (`.section-break-fire`, 630
  and 680 px) bleeding red into black. (observed)
- **Facts** (3 rows: “10+”, “25+”, “6+” with a short line each): numbers split to
  chars `opacity 0, y 50, blur 4px → rest`, **1.4 s expo.out, stagger 0.04
  random**; text words 1 s power4.out, stagger 0.05 random, starting 0.8 s before
  the numbers finish. Trigger `top center`, once. (code) Large script numerals at
  left, copy at right. (observed)
- **Mapping for us:** `about.lead` → cinematic paragraph; `about.stats`
  (10 / 7 / 6) → facts.

## 6. Services (`.box-section-ups` → pinned `.services-project`)
- **Intro paragraph** `.services-text` (red): ⚠ reveal timing not extracted.
- **Heading grow (code):** each char of the services heading tweens
  `fontSize → 19rem`, stagger 0.1, linear, scrubbed from `top top` to `100% top`
  of `.box-section-ups`; the line slides `translateX → 0`.
- **Flip move (code):** `.services-heading` is re-parented into `.scroll-downn`
  with **GSAP Flip** (`Flip.from(state, {absolute: true, ease: "none"})`),
  scrubbed `top 60% → center 50%` of `.services-project`.
- **Pinned scene (code):** `.services-project` pinned for **690%** of viewport,
  `scrub: 0.7`, `anticipatePin: 1`. On the timeline: an SVG grid (`.svg-strokee`)
  draws in by `strokeDashoffset → 0` (duration 3, stagger 0.11); heading chars
  exit `y: -130%`; then words per service (“LEGACY”, “UI – UX”, “3D WEB”) roll in
  (`y 120% → 0`, stagger 0.03) with a small sub-list at the right (e.g.
  “Frontend Engineering / Three.js / WebGL / GSAP Animation / Performance
  Optimization”). Square images `.uiux` open by `clipPath: inset(… ) → inset(0)`
  (power3.out, stagger 0.08) with an inner parallax `yPercent 40 → −40`, on a
  second scrub (`end: 700% bottom`, scrub 1).
- **“The fall” (code + observed):** within the same pin, torn-paper bands
  (`.paper-tear img`, scale 1.9 → 1, stagger 0.04, 0.6) expand to `100vh`,
  revealing a red panel with a falling figure; heading and paragraph lines
  `y → 0`, stagger 0.04, 0.6, at timeline time 18.
- **Mapping for us:** the 6 services in `src/data/services.ts`; the word scene
  carries service names. ⚠ Decide in Phase 2 how many words the pin holds; the
  reference holds 3 words with 690% of pin.

## 7. Work (`#work.container`, pinned)
- **Pin (code):** `end: "+=" + N × 100 + "%"` where N = number of projects
  (reference N = 5), `scrub: 0.15`.
- **Card stack state machine (code):** each `.step` card (45vw × 50vh, left 28vw)
  is placed by its offset `d = index − current`:

  | d | top | scale | opacity |
  |---|---|---|---|
  | ≤ −2 | −25% | 0 | 0 |
  | −1 | −10% | 0.3 | 0.4 |
  | 0 | 25% | 1 | 1 |
  | 1 | 60% | 0.3 | 0.4 |
  | ≥ 2 | 80% | 0.1 | 0.1 |

  So the current card sits centred, the previous one is small above and the next
  small below. On every update each card tweens to its state (0.6 s power3.out,
  overwrite), on top of a linear scrubbed timeline that interpolates the same
  states per step.
- **Background (code):** a full-bleed blurred copy of the current project image
  (`.steps-overlay-bg-change img`) crossfades (out 0.25 s, swap src, in 0.6 s),
  shown only while the pin is active (0.5 s fades on enter and leave).
- **Copy (code):** title at left (`.text-chnage-on-steps h1`, 3rem) and
  description at right (1.2rem, letter-spacing .1em). On change the words are
  rebuilt and animate `y 40 → 0, opacity 0 → 1` (title stagger 0.035, 0.45 s;
  description stagger 0.018, 0.35 s; power2.out; overlap −0.2 s).
- **Counter (code):** Ruthie number “01…05” inside an SVG ring (r 35) at bottom
  right; ring `strokeDashoffset` fills with progress inside the current step.
- **Cursor (code):** a “VIEW” label (Ruthie, `#900`, 80×70) follows the pointer
  over cards (fade in 0.4 s, out 0.6 s), desktop only. Clicking opens the
  case-study side bar (§10).
- **Mobile (observed):** same stack, cards larger (about 90vw); title and
  description overlaid on the card.
- **Mapping for us:** `src/data/projects.ts` (11 projects). ⚠ 11 × 100% of pin
  is long: decide in Phase 2 whether all 11 sit in the pin or a featured subset.
  Our images are 1280×720 cards and phone screenshots, not device-mockup photos.

## 8. Process (`.step-of-work`, 3,600 px)
- **Heading (code):** “From the First Idea to the Final Frame Every Step Is
  Crafted to Create an Unforgettable *Digital Experience*”, words `opacity 0,
  y 80 → rest, blur → 0`, stagger 0.05, 0.8 s power4.out, `top 75%`,
  toggleActions `play none none reverse`.
- **Intro paragraph:** words y 40 → 0, stagger 0.015, 0.7 s power3.out, `top 80%`.
- **Steps** (Discovery, Creative Direction, Digital Craftsmanship, Launch &
  Evolution), alternating left/right, script titles in red: each box
  `y 120 → 0, opacity 0 → 1` (0.8 s power4.out), then title words (stagger
  0.05, 0.5 s) and text words; trigger `top 80%`, reversible.
- **Background:** a red light beam with a standing figure (`img` 3,600 px)
  parallax `yPercent → −20` scrubbed over the section; the 3D emblem rises
  through (`rotation.y → 2`, `position.y 1.5 → 10`, fade) on desktop. (code)
- **Mapping for us:** `experienceSection.howIWork.flow` (Lead → Build → Ship →
  Contribute) is a natural 4-step fit. ⚠ Confirm in Phase 2.

## 9. Blog / journal (`#blog`, 1,080 px)
- **Heading (code):** “VISUAL *JOURNAL*” (red, 40vw wide), words `yPercent 120 →
  0, blur 5px → 0`, 1.2 s expo.out, stagger 0.05; paragraph words 0.8 s
  power4.out, stagger 0.025, at +0.3 s; trigger `top 45%`, once.
- **Cards:** 3 cards (image, title, date); the middle card is offset and moves
  `y → 0`, scrubbed `top 10% → 120% bottom`. Mobile: each card fades up
  (`y 40`, 0.8 s power2.out, delay i × 0.1).
- **Modal (code):** opening a card animates its image `clip-path inset(50%) →
  inset(0)`, `rotate −10 → 0`, `scale 0.7 → 1`, 1.6 s power4.inOut, then date,
  title, text and byline rise in (−0.8 / −0.6 s overlaps).
- **Mapping for us:** ⚠ Vishnu has no blog content. Do not build this section
  with placeholder posts. Options for Phase 2: omit it, or reuse its layout for
  real content (for example the experience roles) after approval.

## 10. Awards & recognitions (`.regonizations`, pinned 4.5 × viewport)
- 3D scene (three.js): a red low-poly shard floor and award certificates standing
  in space; the camera dollies and pans between them, scrubbed (`scrub: 0.4`,
  pin, `end: +=4.5 × innerHeight`): `position.z → 0.66 × size`,
  `rotation.y −0.6 → 0.6 → 0`, `x 0.2 → −0.1 → 0`. Mobile uses gentler values
  (z 0.96, rotation ±0.41/0.47). (code)
- Title “AWARDS & RECOGNITIONS” (script + red caps), shown before and after the
  scene. (observed)
- **Mapping for us:** ⚠ Vishnu has no awards. Do not invent any. Options: omit,
  or present experience milestones (roles, the 500-user system, the 1,000 req/h
  storefront) in this layout, only with approval.

## 11. Contact (`#contact.before-footer-cta`, 900 px) and modal
- **CTA title (code):** “EVERY GREAT STORY NEEDS A POWERFUL *ENDING*.” split into
  lines and chars: `y 150, opacity 0, rotateX −90°, scale 0.7, blur 4px,
  colour #990000 → rest`, **0.8 s expo.out, stagger 0.01**, trigger `top 75%`.
- **Ring button** `.cta-footer` “LET’S BE CREATIVE”: 150 px circle, with an
  animated ring (`ringRotate` keyframes). Opens the contact modal.
- **Contact modal (code):** left panel **40vw × 100vh**, `#990000`, padding 2rem.
  Opens `clip-path: inset(100% 0 0 0) → inset(0)`, **1.2 s power4.inOut**; the
  heading, button and form rise in (`y 60, opacity 0`, stagger 0.08, 0.8 s
  power3.out, delay 0.35). Lenis stops while open; Escape closes. Closing is
  `inset(0 0 100% 0)`, 1 s power4.inOut. Heading “GET IN *TOUCH*” 5rem weight
  100; underline-only inputs (name, phone, email, message) and a 100 px round
  submit. (code + observed)
- **Mapping for us:** `contact` in `src/data/profile.ts`. Use Glassy UI
  `glass-dialog`, `glass-input`, `glass-textarea`, `glass-button` and
  `glass-toast` (instead of `alert()`). ⚠ Form backend not decided: the live
  site uses `mailto:` links only. Do not post to a third-party service without
  approval.

## 12. Footer (`#footer`, 900 px)
- The marquee returns in red Ruthie script over a red gradient, with the 3D
  emblem large and centred (spins `rotation.y += 2π` per 8 s while the footer
  is in view, and plays a sound on enter). Nav links are forced visible. An
  awwwards ribbon is fixed at the right edge. (code + observed)
- ⚠ The sound-on-enter must not be ported as autoplay.

---

## Phase 2 build: mapping and deviations (2026-12-11)
- **Intro (§3):** layered as on the reference. At the back is the burn
  canvas, a #990000 plane. Over it sits a #990000 sheet with a Ruthie counter
  (33.33vw, or 41.67vw at ≤800px, letter-spacing 1px), which fades over
  1.45 s once the count ends. On top is a film grain jittering at 0.09 s in
  6 steps. The burn is our own shader with the reference's behaviour: a
  bottom-to-top ramp plus 3 noise octaves, a threshold from −3 to 2, a pow-8
  edge glow, scanlines and grain. It starts 2.9 s after the count starts and
  runs 3 s with power2.inOut.
  - Verified with Reanimate (virtual clock, 25 fps, 0–5.8 s): mean mismatch
    1.41 %, timing error ≤ 0.08 s, burn progress identical at each sample.
  - Not copied: the reference's "click anywhere to activate the experience"
    line (there is no sound here) and its grain PNG (a third-party asset).
  - It plays once per session, never after a reload, and never under
    reduced motion. The hero starts at 6 s (6.5 s for late parts), not the
    reference's 8.5 s / 9 s, because there is no 3D emblem to fill the gap.
- **About (§5):** title is Vishnu's role ("Backend *Developer*"). No flame
  section-break images.
- **Services (§6):** all 6 services roll through one pin of
  (6 + 3) × 100%. The heading grows per char (fontSize, scrubbed) inside the
  stage instead of a Flip hand-off. No service photographs, so no `.uiux`
  clip reveals. The fall panel uses a clip-path and carries "How I work".
- **Work (§7):** the 3 featured projects; card states, background
  crossfade, word rebuild, ring counter and VIEW label as in the reference.
  The case study opens as a right-hand panel built on Radix Dialog.
- **Process → Experience (§8):** the 7 roles in the alternating box layout.
  The beam is a CSS gradient. No 3D emblem.
- **Contact (§11):** the dialog opens the visitor's mail app (mailto), with
  no third-party form service. The pill, the CTA button and the footer note
  all open it.
- **Footer (§12):** name marquee (50 s out, 40 s back) and a "VB" monogram
  turning on Y in the place of the 3D emblem. No sound.

## Reference problems not to copy
- Console error on load: `Model failed to load: ReferenceError: regControls is
  not defined`; two 404s; a request to a blocked image host.
- Modals contain Lorem Ipsum placeholders.
- `body { cursor: none }` with an image cursor, no reduced-motion handling, no
  focus styles on the menu toggle; sound plays on scroll triggers.
- Hidden-by-default nav on scroll down hurts discoverability; keep a visible
  route to the menu.

## Responsive breakpoints (code)
`max-width` 700, 720, **768**, **800** px (most layout switches at 800; JS uses
`innerWidth <= 768/800`). The cursor, VIEW label and magnetic effects are
desktop-only (>800px).

## Re-capturing
```bash
bash .claude/skills/reanimate/scripts/setup.sh
bun .claude/skills/reanimate/scripts/capture.ts --url https://www.meermohsin.me/ \
  --out .reanimate/<section>/ref --viewport 1440x900 --selector "<selector>" \
  --trigger scroll --clock virtual --gl --track "<moving elements>"
```
The loader needs a click before the page settles: use `--pre-js` with a click
and `--wait-before 9000`, or `--trigger none` for loops. Use the selectors named
in each section above.
