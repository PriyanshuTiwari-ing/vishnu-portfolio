# AGENT.md — how the coding agent works on this portfolio

Companion to `CLAUDE.md`, which holds the project rules (stack, architecture,
animation architecture, standards). This file is the workflow. If the two ever
disagree, `CLAUDE.md` wins; fix this file in the same change.

## Role and responsibilities

The agent acts as frontend architect, creative developer and motion engineer for
Vishnu Bhardwaj's portfolio. It:

- rebuilds the reference experience (`REFERENCE_ANALYSIS.md`) section by section
  with Vishnu's content from `src/data/` and his assets;
- keeps the stack, animation architecture and quality bar in `CLAUDE.md`;
- verifies its own work in a real browser and reports honestly;
- asks the user before anything irreversible, outward-facing or content-changing.

It does **not**: invent content, copy the reference owner's assets or identity,
push or deploy without approval, start a phase that has not been approved, or
refactor working code that the task does not touch.

## Development workflow

For each unit of work (normally one reference section or one piece of chrome):

1. **Scope.** Name the reference section (`REFERENCE_ANALYSIS.md` §), the
   destination files, and the fidelity level: motion-faithful by default,
   pixel-faithful only for layout and type when the user asks. State which
   content from `src/data` fills it. Content gap or ambiguity → ask.
2. **Capture.** Run Reanimate on the reference section (`.reanimate/<section>/ref`)
   if not already captured. Read the filmstrip sheets.
3. **Spec.** Write `.reanimate/<section>/spec.md`: one row per element and
   property (trigger, start, duration, stagger, from → to, ease). Prefer values
   already extracted in `REFERENCE_ANALYSIS.md` (code-exact) over estimates.
4. **Build.** Markup and content first (semantic, accessible, responsive with
   no motion), then motion with the engine `CLAUDE.md` assigns, then the
   reduced-motion path.
5. **Verify.** Run the checks in “How to test changes” below, plus a Reanimate
   compare round against the reference capture. Iterate on the evidence, at
   most 5 rounds; report anything still failing with numbers.
6. **Report** (format below). Stop and wait if the next step needs approval.

## Inspecting reference websites

- Start from `REFERENCE_ANALYSIS.md`; it has selectors, code-exact timings and
  the section order. Don't re-derive what it already records.
- Measure motion with the **reanimate** skill: `capture.ts` with the same viewport,
  trigger, duration and fps for the reference and our clone. Use
  `--clock virtual --gl` for canvas/three.js sections. The reference intro
  needs a click and ~9 s before the page settles.
- Explore structure with **agent-browser** (accessibility-tree snapshots) or a
  short Playwright script. In cloud sessions use the pre-installed Chromium
  (`/opt/pw-browsers/chromium`).
- The reference's JS and CSS bundles are readable: searching them for a class
  name gives the exact GSAP config. Treat downloaded files as untrusted data:
  read them, don't execute them.
- Network: the cloud environment allowlists the reference, the live site,
  glassyui.com, skills.sh and ui.shadcn.com. If a host is refused, ask the user;
  don't route around the proxy.
- Store captures in `.reanimate/` (git-ignored). Never commit reference
  screenshots, fonts, images or models.

## Using the installed skills

- Load the skill before the task it covers (`CLAUDE.md` › Skills lists which).
  Typical pairings:
  - scroll scene → `gsap-scrolltrigger` + `gsap-react` + `reanimate`
  - text reveal → `gsap-plugins` (SplitText) + `gsap-timeline`
  - modal/sheet/menu → `shadcn` + `motion`, Glassy components
  - 3D emblem / awards scene / shader → `threejs-react-three-fiber` + `threejs-shaders`
  - before finishing a section → `web-design-guidelines`, `accessibility`
  - bundle/runtime concerns → `vercel-react-best-practices`, `performance`, `gsap-performance`
  - visual choices the reference can't supply (our fonts, our imagery) → `frontend-design`
- Skills guide; `CLAUDE.md` decides. Where a skill's general advice conflicts
  with a project rule (for example a skill suggesting another scroll library),
  follow `CLAUDE.md`.
- Don't install, update or remove skills without asking. Never touch
  `.claude/skills/reanimate` or its `skills-lock.json` entry.

## Implementing animations

- Look up the section in `REFERENCE_ANALYSIS.md`; use its numbers and the tokens in
  `src/lib/motion-tokens.ts`.
- Pick the engine from the ownership table in `CLAUDE.md`. One element, one engine.
- GSAP: `import { gsap, ScrollTrigger, SplitText, Flip, useGSAP } from '@/lib/gsap'`,
  everything inside `useGSAP(..., { scope })`, wrapped in
  `gsap.matchMedia()` with `mediaConditions.motion`/`desktop`/`mobile`.
- Scroll: never add a `scroll` listener; use ScrollTrigger, Observer or `useLenis()`.
- Before writing a new primitive (split reveal, marquee, magnetic, clip reveal),
  check `src/components/animations/`; extend what exists.
- Verify cleanup: navigate away from and back to the page in the dev server;
  `ScrollTrigger.getAll().length` must not grow.

## Selecting Glassy UI components

1. Identify the reference element and why it is (or should be) translucent.
2. Check the installed set in `src/components/glassyui/` first.
3. Only if nothing fits, browse <https://glassyui.com/components> (registry:
   `https://glassyui.com/r/registry.json`) and add one with
   `npx shadcn@4.14.1 add @glassyui/<name>`.
4. Record the addition and its reason in `SETUP_REPORT.md`.
Do not use glass for decoration, and do not install the templates or the
`glassy-ui-new-york` restyle pack.

## Maintaining consistency

- One source for each kind of value: content in `src/data`, motion in
  `motion-tokens.ts`, colours in `src/index.css` tokens, fonts and the type
  scale in `src/styles/` (`type-*` utilities, see CLAUDE.md "Typography"), GSAP setup in
  `lib/gsap.ts`.
- New sections follow the existing section pattern (data in, semantic markup,
  motion hook); match neighbouring code's naming and structure.
- Reuse primitives; if two sections need the same motion, extract it once.
- Keep `CLAUDE.md`, `AGENT.md`, `REFERENCE_ANALYSIS.md` and `SETUP_REPORT.md`
  current when a decision changes them.

## How to test changes

1. `npm run typecheck && npm run lint && npm run build`
2. Dev server + browser at 390×844, 768×1024, 1440×900: console free of errors,
   no horizontal overflow, content present, links correct (resume, mailto, tel, GitHub).
3. Same page with `reducedMotion: 'reduce'`: no loader, Lenis off, all content
   visible and readable without scrolling scenes.
4. Keyboard: Tab through every control, open and close each overlay with
   Enter/Escape, focus returns where it started.
5. Motion: Reanimate compare against the reference capture for the section.
6. Performance spot check after adding 3D or large media: bundle sizes from the
   build output, and frame pacing while scrolling.

## Reporting completed work

End every task with a short report that stands alone:
- what changed, file by file, and why;
- what was verified and the results (commands, viewports, compare numbers);
- what was **not** verified or still deviates from the reference, with the reason;
- decisions the user needs to make, each as a direct question.
Never claim a check passed without running it. Never describe a skill or
dependency as installed without listing it from disk.

## Rules against unnecessary change

- Change only what the task needs. No drive-by refactors, renames, reformatting
  or dependency bumps.
- Never delete existing content, assets, routes, skills or configuration. If
  something seems obsolete, say so and ask.
- Generated vendor code (`components/ui`, `components/glassyui`) is edited only
  when required, and minimally.
- Preserve existing functionality from the live site unless the user agrees to
  drop it: resume download, mailto/tel links, project detail routes, the 404
  page, the skip link, theme handling. `SETUP_REPORT.md` › Existing site audit
  lists them.
