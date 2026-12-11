# CLAUDE.md — Vishnu Bhardwaj portfolio

Primary instructions for Claude Code in this repository. `AGENT.md` describes the
agent's workflow and must stay consistent with this file. If they disagree, this
file wins; fix the other one.

## Project overview

The personal portfolio of **Vishnu Bhardwaj, Backend Developer** (Rohtak,
Haryana), rebuilt as an immersive, animation-driven site whose experience is
modelled on a reference portfolio.

| | |
|---|---|
| Existing site (identity and content source) | <https://vishnu-bhardwaj-lac.vercel.app/> |
| Primary UI/UX reference | <https://www.meermohsin.me/> — analysed in `REFERENCE_ANALYSIS.md` |
| Glass components | <https://glassyui.com/> (shadcn registry `@glassyui`) |
| Setup record | `SETUP_REPORT.md` |

### Objectives
1. Recreate the reference's page flow, layout, motion, timing, easing and
   interactions as closely as is technically and legally sound.
2. Present **only Vishnu's identity and content**: name, role, projects,
   services, experience, contact details, portrait and project images.
3. Stay fast, accessible, responsive and stable on mobile, tablet and desktop.

### Current phase
**Phase 2 (the redesign) is in progress.** The home page `/` has every
section: intro loader, hero, about, services, work (with case-study panel),
experience, contact CTA and dialog, footer. Blog and Awards are left out (no
real content). `src/pages/setup-check*.tsx` and `src/pages/typography-specimen.tsx`
(`/typography`) are temporary verification pages, to be deleted before launch.

## Source of truth for content

The original source code of the live site is **not** in this repository; only
its deployed build exists. Its content and assets were recovered verbatim on
2026-12-11:

- `src/data/profile.ts`: identity, contact, about, SEO, navigation, 404 copy
- `src/data/projects.ts`: 11 projects with detail-page copy (and known link issues)
- `src/data/services.ts`, `src/data/experience.ts`
- `src/assets/images/`: portrait, avatar, project cards and screenshots
- `public/vishnu-bhardwaj-resume.pdf`, `public/favicon.svg` (same URLs as live)
- `docs/existing-site/`: raw page text, links and a screenshot sheet of the live site

Rules:
- Never replace Vishnu's details with the reference owner's (name, photos,
  projects, awards, social links, copy). The reference provides **behaviour, not
  content**.
- Never invent content: no fake blog posts, awards, testimonials, metrics or
  alt text. If a reference section has no real counterpart, ask the user.
- Edit copy only when the user asks; fix typos only after confirming them.

## Tech stack (installed versions in `SETUP_REPORT.md`)

- **React 19 + TypeScript 7 + Vite 8**, React Router 8 (library mode, `BrowserRouter`)
- **Tailwind CSS v4** via `@tailwindcss/vite`: no `tailwind.config.js`; theme in
  `src/index.css`
- **shadcn/ui** (Radix base, style `radix-nova`), utilities via the `cn` package
- **Glassy UI** components in `src/components/glassyui/`
- **GSAP 3.15** + `@gsap/react` (ScrollTrigger, Flip, SplitText, Observer)
- **Motion 15** (`motion/react`)
- **Anime.js 5**
- **Lenis** smooth scroll
- **three.js + React Three Fiber + drei** for the 3D scenes the reference uses
- **Lucide React** icons; oxlint for linting

## Commands

```bash
npm install           # install dependencies
npm run fonts         # fetch General Sans (also runs before dev and build)
npm run dev           # dev server, http://localhost:5173
npm run typecheck     # tsc -b
npm run lint          # oxlint
npm run build         # tsc -b && vite build -> dist/
npm run preview       # serve dist/ on http://localhost:4173
```

## Project architecture

```
src/
  main.tsx                 BrowserRouter + AppProviders + App
  App.tsx                  routes (/, /project/:slug and 404 return in Phase 2)
  index.css                Tailwind v4 entry, shadcn theme tokens (@theme inline)
  assets/images/           Vishnu's images, imported so Vite hashes them
  data/                    all site content, typed. No copy in components.
  lib/
    gsap.ts                the ONLY place GSAP plugins are imported/registered
    motion-tokens.ts       shared eases, durations, staggers, Lenis options
    anime.ts               Anime.js entry point
    lenis-context.ts       Lenis React context
    utils.ts               cn()
  hooks/                   use-lenis, use-prefers-reduced-motion, ...
  components/
    providers/             AppProviders (GlassProvider, MotionConfig, SmoothScroll)
    ui/                    shadcn components (CLI-managed)
    glassyui/              Glassy UI components (CLI-managed)
    layout/                persistent chrome: header, ledger bar, cursor, footer   (Phase 2)
    navigation/            nav lists, compact menu overlay                          (Phase 2)
    sections/              one folder per page section: hero, about, services,
                           work, process, contact ...                               (Phase 2)
    animations/            reusable motion primitives: split-text reveal,
                           marquee, magnetic, clip reveal                          (Phase 2)
    three/                 R3F scenes, always lazy-loaded                          (Phase 2)
  pages/                   route components
public/                    files served at fixed URLs (resume, favicon)
docs/existing-site/        snapshot of the live site before the redesign
.claude/skills/            project skills (see below)
.reanimate/                Reanimate captures and evidence (git-ignored)
```

Keep animation logic out of content: a section component reads from
`src/data`, renders semantic markup, and attaches motion through a hook or an
`animations/` primitive. Create the Phase 2 folders when their first file is
written, not before.

## Skills

Installed in `.claude/skills/`, locked in `skills-lock.json`. Use them; do not
work from memory where a skill covers the task.

| Skill | Use it for |
|---|---|
| `reanimate` | **Every** reference section: capture, write the motion spec, build, compare frame by frame. Do not reinstall or overwrite it. |
| `frontend-design` | Visual decisions (type pairing, palette, layout) where the reference leaves freedom or cannot be copied |
| `gsap-core`, `gsap-timeline`, `gsap-scrolltrigger`, `gsap-plugins`, `gsap-react`, `gsap-performance` | All GSAP work; `gsap-react` rules are mandatory |
| `motion` | Motion for React. Its content is served by the `motion` MCP server (not configured, see `SETUP_REPORT.md`) |
| `shadcn` | Adding, composing and styling shadcn/Glassy UI components |
| `threejs-react-three-fiber`, `threejs-shaders` | 3D emblem, awards scene, fluid and loader shaders |
| `vercel-react-best-practices` | React performance patterns, bundle splitting, re-renders |
| `web-design-guidelines` | UI review against the Web Interface Guidelines before finishing a section |
| `accessibility` | WCAG 2.2 checks |
| `performance` | Load and runtime performance audits |
| `agent-browser` | Driving a browser to inspect pages and test the site. Set `AGENT_BROWSER_EXECUTABLE_PATH=/opt/pw-browsers/chromium` in cloud sessions. |

## Animation architecture

One engine per job, never two engines on the same element:

| Engine | Owns |
|---|---|
| **GSAP** (+ ScrollTrigger, Flip, SplitText, Observer) | Scroll-linked and scroll-triggered motion, pinned sections, parallax, text splitting and reveals, the work-gallery state machine, multi-step timelines, the intro sequence, marquee velocity, 3D camera/object tweens driven by scroll |
| **Motion** (`motion/react`) | Component state: mount/unmount (`AnimatePresence`), modal and sheet presence, layout animations, hover/press/focus states, page/route transitions |
| **Anime.js** | Self-contained micro-interactions and SVG work (path drawing, morphing, small loops) where it is simpler than GSAP |
| **CSS** | Trivial hover/focus transitions and infinite keyframe loops with no JS state |
| **R3F `useFrame`** | Per-frame 3D updates; tween scroll-driven values with GSAP, not in `useFrame` |

Rules:
- Import GSAP only from `@/lib/gsap`. Write GSAP in React with `useGSAP(() => …,
  { scope: ref })`; wrap handlers created later in `contextSafe`. Never leave
  tweens or ScrollTriggers alive after unmount.
- **One scroll system:** the single Lenis instance in `SmoothScroll` drives
  `ScrollTrigger.update` from `gsap.ticker`. No other scroll listeners for
  animation; use ScrollTrigger callbacks or `useLenis()`.
- Create ScrollTriggers top to bottom in page order, or set `refreshPriority`.
  Call `ScrollTrigger.refresh()` after fonts, images or layout change.
- Scrubbed timelines use `ease: "none"`.
- Take timings from `REFERENCE_ANALYSIS.md` and `src/lib/motion-tokens.ts`; add new
  tokens there, not inline magic numbers.
- Animate `transform`, `opacity`, `filter` and `clip-path`; never `top`/`left`/`width`
  in scroll scenes unless the reference requires it (then measure the cost).
- Anime.js: create inside `createScope({ root })` in an effect and `scope.revert()`
  on cleanup.
- **Reduced motion:** GSAP motion goes inside `gsap.matchMedia()` with
  `mediaConditions.motion`; Motion is covered by `MotionConfig reducedMotion="user"`;
  Lenis turns off; the intro loader is skipped; pinned scenes become static,
  readable sections; no autoplaying audio ever.
- Every animation must correspond to something the reference does (cite the
  section in `REFERENCE_ANALYSIS.md`) or to a user action. No decorative extras.

## Component standards
- Function components in TypeScript, named exports for components (default
  exports only for lazy-loaded routes and scenes). Files in kebab-case.
- Props typed with interfaces; no `any`.
- Content comes from `src/data`; components don't hard-code copy.
- Semantic HTML first (`header`, `nav`, `main`, `section` with headings,
  `footer`, real `button`s and `a`s).
- Split text must keep accessible text: `aria-label` on the container,
  `aria-hidden` on the split spans (SplitText `aria: "auto"` does this).
- Lazy-load heavy parts with `React.lazy`: three.js scenes, the loader shader,
  route pages.

## Tailwind CSS v4 conventions
- Configuration lives in CSS: `@theme` / `@theme inline` in `src/index.css`.
  Never add `tailwind.config.js`, never install Tailwind v3.
- Design tokens (colours, fonts, sizes) are CSS variables in `src/index.css`
  and the files it imports from `src/styles/`,
  exposed through `@theme inline`; use them as utilities (`bg-background`,
  `text-foreground`, ...).
- Use utilities in markup; put complex keyframes and multi-property effects in
  `src/index.css` under `@layer components` or `@utility`.
- Use `cn()` from `@/lib/utils` to merge classes.

## Typography
- Families (tokens in `src/styles/typography.css`, faces in `src/styles/fonts.css`):
  `font-display` / `font-body` General Sans (headings, body, nav, buttons, UI);
  `font-editorial` Instrument Serif (italic accent words, the odd expressive
  heading); `font-mono` Geist Mono (metadata, counters, project numbers, labels).
  `font-script` Ruthie (OFL) is used only by the intro counter (`type-counter`),
  as on the reference loader.
- Set text with the `type-*` utilities, which fix family, size, weight,
  line-height and tracking together: `type-hero`, `type-section`,
  `type-subheading`, `type-lead`, `type-body`, `type-small`, `type-meta`,
  `type-editorial-heading`. Modifiers: `type-caps` (capitals: looser
  tracking, weight 500), `type-editorial` (an italic serif span inside a sans
  heading, one or two words). Don't hand-roll sizes with arbitrary values.
- Sizes follow the reference's vw proportions with a switch at 800px
  (`REFERENCE_ANALYSIS.md`, "Typography: measured sizes"). Negative tracking
  only on hero/section/subheading. Instrument Serif is an accent: never body
  copy, never a whole section of text.
- General Sans is **not in git** (ITF FFL forbids public redistribution):
  `npm run fonts` fetches it, and `predev`/`prebuild` run that automatically.
  Never commit, subset or convert it.
- `/typography` is the temporary specimen page; check type changes there at
  390, 768 and 1440 before using them in a section.

## shadcn/ui conventions
- Add components with the CLI, from the project root:
  `npx shadcn@4.14.1 add <name>` (pinned to the version Glassy UI documents).
- Generated files in `src/components/ui/` may be edited deliberately; note why in
  the commit message. Don't regenerate over local edits without `--diff`.
- Read `.claude/skills/shadcn/rules/*.md` before composing forms or overlays.

## Glassy UI usage
- Install with `npx shadcn@4.14.1 add @glassyui/<component>`; source stays in
  `src/components/glassyui/` (CLI-managed, keep edits minimal).
- Installed: glass-provider, glass-surface, glass-button, glass-dialog,
  glass-sheet, glass-input, glass-textarea, glass-toast (+ glass-panel as an
  internal dependency).
- `GlassProvider` (in `AppProviders`) is dark by default; `<html data-lg-theme="dark">`.
- Use glass only where the reference shows translucent UI or where an overlay
  needs it: the “Let's Connect” pill, the contact dialog and form, case-study
  side sheets, toasts. The reference is mostly flat red/black type and imagery;
  glass is an accent, not a page style.
- Add a new Glassy component only when a reference element needs it, and record
  it in `SETUP_REPORT.md`.

## Responsive design
- Test at 390×844 (mobile), 768×1024 (tablet), 1440×900 (desktop) and 1920×1080.
- Reference breakpoint: **800px** (also 768). Desktop-only effects (custom
  cursor, VIEW label, magnetic buttons, pointer-tracked 3D) are disabled at
  ≤800px and on touch.
- No horizontal overflow at any width (`scrollWidth === innerWidth`).
- Use `dvh`/`svh` for full-height sections on mobile.

## Accessibility (WCAG 2.2 AA)
- Keyboard: every interactive element reachable, with a visible focus ring;
  menu, dialog and sheet trap and return focus (Radix does this); Escape closes.
- Never hide the native cursor without a fallback; never require hover.
- Colour contrast ≥ 4.5:1 for body text (check red `#990000` on black, which
  fails for small text: use it for large display type only).
- Respect `prefers-reduced-motion` (see above). No autoplay audio.
- Images have real alt text from `src/data`, or `alt=""` when decorative.
- Provide a skip link to `#main` (the live site has one).

## Performance requirements
- Lazy-load three.js and every 3D/shader scene; keep it out of the main chunk.
- Images: WebP/AVIF, explicit width/height, `loading="lazy"` below the fold,
  `fetchpriority="high"` for the hero portrait.
- Cap WebGL DPR at 1.5 (1 on mobile) as the reference does; pause render loops
  when off-screen (`frameloop="demand"` or visibility checks).
- No layout thrash in scroll handlers; `will-change` only during an animation.
- Budget: main JS chunk under 250 kB gzip; LCP < 2.5 s and CLS < 0.1 on a mid
  mobile. Check with the `performance` skill.

## Coding conventions
- TypeScript strict; `npm run typecheck` and `npm run lint` clean (existing
  vendor warnings in `components/ui` and `components/glassyui` aside).
- Imports via `@/`; order: packages, then `@/` modules, then relative.
- Small, focused components and hooks; no premature abstraction.
- Comments explain why, not what.

## Git and project safety
- Work on the assigned `claude/*` branch. Commit only when asked or at the end
  of an approved task; never push or deploy without the user's go-ahead.
- Never delete or overwrite existing content, assets, skills, or configuration
  without asking. `skills-lock.json` and `.claude/skills/reanimate` are user-managed.
- Do not commit `.reanimate/` evidence, `node_modules/`, `dist/`, or secrets.
- Do not commit screenshots or files copied from the reference site (another
  person's work, and this repository is public).
- No new dependency without a stated need; record every addition in `SETUP_REPORT.md`.

## Testing and verification (before calling any task done)
1. `npm run typecheck`, `npm run lint`, `npm run build`: all pass.
2. Run the dev server and open the page in a real browser (Playwright or
   agent-browser) at mobile and desktop sizes, plus once with
   `reducedMotion: 'reduce'`: no console errors, no horizontal overflow.
3. For a recreated reference section: a Reanimate compare round against the
   reference capture, with the numbers reported.
4. Keyboard walk-through of any new interactive element.
5. Report what was verified, with the numbers, and what was not.
