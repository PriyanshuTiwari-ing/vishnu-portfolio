# Setup report — Phase 1

Date: 2026-12-11. Branch: `claude/quirky-albattani-vj7xgt`. Nothing was pushed
or deployed.

## 1. Existing project audit

### What the repository contained before setup
Only the Reanimate skill (`.claude/skills/reanimate`), `skills-lock.json` and
`.gitignore`. **The source code of the live site was not in the repository**,
and no other accessible repository holds it. The live deployment publishes no
source maps, so the original components could not be recovered.

### What the live site is (from its deployed build)
<https://vishnu-bhardwaj-lac.vercel.app/>

| Aspect | Finding |
|---|---|
| Framework | Vite SPA, React **19.2.8**, React Router **7.18.2**, JavaScript (a `src/hooks/useTheme.js` is referenced in its HTML) |
| Styling | Tailwind CSS **v4**, custom tokens (`--color-canvas #18181b`, `--color-ink #fafafa`, `--color-accent #4ade80`, …), dark default with a light theme |
| Fonts | Oswald and Smooch Sans (Google Fonts) |
| Animation | Anime.js **4.5.0** (a separate `animation` chunk), IntersectionObserver reveals, requestAnimationFrame loops, `prefers-reduced-motion` handled. No GSAP, Motion or Lenis. |
| Routes | `/`, `/project/:slug` (9 detail pages), `*` 404 page |
| Sections | header + nav (Work [10], Service [6], Experience [7], About, Contact, “Let's Talk”), hero, a horizontal draggable project carousel (8,550px scroll zone), services grid + marquee, a mid-page CTA, experience with a sticky timeline, about with counters, contact, footer |
| Functionality | Theme toggle (light/dark, stored in `localStorage["portfolio-theme"]`, bootstrapped in `<head>` to avoid a flash); “BYTE” cat mascot (interactive companion with speech lines “hey, i'm byte.”, “welcome.”, “you can scroll up, you know.”, “he can build that.”, “actual work happened.”, “don't be shy.”, and blink/breathe/tail/salute animations); project carousel with prev/next buttons and “Grab to play” drag; services marquee with a Pause control; mobile menu (Open/Close); skip link to `#main`; resume download; mailto and tel links |
| Content | Recovered in full: see below |
| Images | 12 WebP files (portrait, avatar, 5 project cards at 1280×720, 5 mobile screenshots) |
| SEO | Title, description, author, Open Graph and Twitter tags (no og:image/canonical yet, by the author's own note) |

**Bugs found on the live site** (not fixed, recorded for Phase 2):
1. Opening `/project/<slug>` directly returns Vercel's **404**: the deployment has
   no SPA rewrite. Only in-app navigation works. Fix: a rewrite of all paths to
   `/index.html` (for Vercel, `vercel.json` `rewrites`).
2. “Live Preview” on ShipBihar, SentinelMind, Nycom and Expense Tracker links to
   the GitHub repository, not a live site.
3. Detail pages without their own screenshot show the ShipBihar and Yarnvia
   images instead.
4. The nav says Work [10] while the carousel holds 11 projects.

### What was recovered into this repository
| Path | Contents |
|---|---|
| `src/data/profile.ts` | Name, role, headline, location, availability, email, phone, socials, resume, SEO, about copy and stats, contact copy, nav anchors, 404 copy |
| `src/data/projects.ts` | 11 projects, all detail-page copy (summary, service, role, tools, reflection), links, image references, and the known link issues as comments |
| `src/data/services.ts` | Section copy, 6 services, marquee words |
| `src/data/experience.ts` | Section copy, 7 roles, “How I work” |
| `src/assets/images/*.webp` | All 12 images (hash suffixes removed) |
| `public/vishnu-bhardwaj-resume.pdf`, `public/favicon.svg` | Same URLs as on the live site |
| `docs/existing-site/` | `home-page.json` (full page text, every link, section map), `project-pages.json` (each detail page's text, images, links), `home-contact-sheet.webp` (screenshots of the whole home page) |

Content was copied verbatim. The only edit: three card images had no published
alt text, so they have `alt: ''` and a comment, not invented text.

## 2. Reference audit
See `REFERENCE_ANALYSIS.md`. Evidence (git-ignored) is in
`.reanimate/reference-audit/`: 47 desktop and 43 mobile scroll-step
screenshots, intro frames, menu and modal states, contact sheets, DOM maps.

Glassy UI was explored through its docs and registry
(`https://glassyui.com/r/registry.json`, 38 components and 3 templates). It
needs React 19+, Tailwind 4 and `npx shadcn@4.14.1`.

## 3. Skills

### Retained
| Skill | Source | Notes |
|---|---|---|
| `reanimate` | `NiazMorshed2007/reanimate` @ 3f7a55a | Untouched (same lock entry and files). Its `scripts/setup.sh` was run: Bun deps installed, Chromium aliased to the pre-installed build, ffmpeg ready (`ready: …/scripts`). |

### Installed
All installed for Claude Code into `.claude/skills/` with
`npx skills add <repo> --skill <name> -a claude-code -y`, recorded in
`skills-lock.json`, and verified on disk and in the Claude Code skill list.

| Skill | Repository | Why |
|---|---|---|
| `frontend-design` | anthropics/skills | Required |
| `vercel-react-best-practices` | vercel-labs/agent-skills | Required |
| `web-design-guidelines` | vercel-labs/agent-skills | Required |
| `agent-browser` | vercel-labs/agent-browser | Required |
| `gsap-core`, `gsap-timeline`, `gsap-scrolltrigger`, `gsap-plugins`, `gsap-react`, `gsap-performance` | greensock/gsap-skills (official GreenSock) | GSAP, ScrollTrigger, Flip/SplitText/Observer, React cleanup |
| `motion` | motiondivision/ai-kit (official Motion) | Motion for React |
| `shadcn` | shadcn-ui/ui (official) | shadcn/ui and Tailwind v4 conventions, Glassy UI via shadcn |
| `accessibility`, `performance` | addyosmani/web-quality-skills | WCAG 2.2 and web performance audits |
| `threejs-react-three-fiber`, `threejs-shaders` | cloudai-x/threejs-skills | The reference's 3D scenes and shaders (the most-installed three.js skills) |

### Searched but not installed
Found through the skills.sh search API (the CLI's interactive `find` returns
nothing without a terminal):
- **Anime.js:** no official skill (only community packages of a few hundred to a
  few thousand installs, or video-framework skills). Anime.js has a narrow role
  here; its own docs suffice.
- **Tailwind CSS v4:** no official skill; the official `shadcn` skill covers v4
  conventions for this stack.
- **Lenis:** only small community skills; usage is covered in `CLAUDE.md` and
  `gsap-scrolltrigger`.
- **Frontend testing:** `anthropics/skills › webapp-testing` overlaps with
  `agent-browser` and Reanimate's Playwright tooling.
- Other GSAP skills (`gsap-utils`, `gsap-frameworks` for Vue/Svelte): not needed.

### Tooling the skills need
- `agent-browser` CLI **0.45.0** installed globally (`npm i -g agent-browser`).
  Its browser download is blocked here; it works with
  `AGENT_BROWSER_EXECUTABLE_PATH=/opt/pw-browsers/chromium` (verified by
  opening the reference and taking an accessibility snapshot). This global
  install lives in the container only; new sessions need it again.
- **`motion` skill: not functional yet.** It serves its content from the hosted
  MCP server `https://mcp.motion.dev`, which is not configured and whose host is
  not allowlisted. See “Manual steps”.

## 4. Dependencies (installed versions)

| Package | Version | Why |
|---|---|---|
| react, react-dom | 19.3.1 | Core |
| react-router | 8.5.4 | Routes `/`, `/project/:slug`, 404 (live site used 7.18.2) |
| typescript | 7.0.2 (dev) | Strict by default |
| vite | 8.4.2 (dev) | Build tool, same as the live site |
| @vitejs/plugin-react | 6.3.1 (dev) | |
| tailwindcss, @tailwindcss/vite | 4.3.5 (dev) | Tailwind v4, Vite plugin |
| shadcn | 4.24.1 | Runtime package for `shadcn/tailwind.css` (added by `shadcn init`) |
| radix-ui | 1.8.4 | shadcn primitives (added by `shadcn init`) |
| class-variance-authority | 0.7.1 | shadcn variants |
| cn | 0.5.2 | shadcn's class merger; replaces `clsx` + `tailwind-merge` for shadcn code |
| clsx | 2.1.1 | Used by Glassy UI components |
| tw-animate-css | 1.4.0 | shadcn animation utilities |
| @radix-ui/react-dialog, -slot, -toast | 1.3.4 / 1.5.3 / 1.3.4 | Glassy UI dependencies |
| gsap | 3.15.1 | ScrollTrigger, Flip, SplitText, Observer included |
| @gsap/react | 2.1.2 | `useGSAP` |
| motion | 15.0.2 | Motion for React |
| animejs | 5.0.1 | Micro-interactions/SVG (live site used 4.5.0) |
| lenis | 1.3.30 | Smooth scroll |
| lucide-react | 1.90.0 | Icons |
| three | 0.187.0 | The reference renders 4 WebGL scenes (r180) |
| @react-three/fiber | 9.8.2 | React renderer for three.js |
| @react-three/drei | 10.7.9 | R3F helpers (GLTF loading, etc.) |
| @types/three | 0.187.0 (dev) | |
| oxlint | 1.97.0 (dev) | Linter from the Vite template |

Not installed, by decision:
- `tailwind-merge`: `cn` does its job.
- A separate `framer-motion`: `motion` is the current package.

`npm ls` shows no invalid or unmet peer dependencies. React resolves to one copy.
`npm audit`: 0 vulnerabilities.

### Fonts (added in the typography task, 2026-12-11)
`@fontsource-variable/geist` (shadcn's default) was **removed**; the fonts below
replace it. All are unmodified official files (no subsetting or conversion).

| Font | Source | Licence | Files | In git? |
|---|---|---|---|---|
| General Sans 2.000 | Fontshare (Indian Type Foundry), `api.fontshare.com/v2/fonts/download/general-sans` | ITF Free Font License v2.0 | `GeneralSans-Variable.woff2` (wght 200–700, 38 kB) + `FFL.txt` | **No.** The FFL allows self-hosting on our own site but forbids redistribution through a public repository. `npm run fonts` (`scripts/fetch-fonts.mjs`, run automatically by `predev`/`prebuild`) downloads the zip and extracts the two files byte for byte into `src/assets/fonts/general-sans/` (git-ignored). Verified identical to the manually downloaded zip. |
| Instrument Serif 1.000 | github.com/Instrument/instrument-serif | SIL OFL 1.1 | Regular + Italic woff2 (static, 400 only; no variable version exists) + `OFL.txt` | Yes |
| Geist Mono 1.700 | github.com/vercel/geist-font | SIL OFL 1.1 | `GeistMono-Variable.woff2` (wght 100–900; renamed file only) + `OFL.txt` | Yes |

The builder (Vercel or a laptop) needs to reach `api.fontshare.com` once; in
this cloud environment that host was added to the network allowlist, and Node
needs `NODE_USE_ENV_PROXY=1 NODE_EXTRA_CA_CERTS=/root/.ccr/ca-bundle.crt` to use
the proxy. Italic General Sans was not downloaded: nothing in the design uses it.

## 5. Configuration

| Item | Status |
|---|---|
| Vite | `vite.config.ts`: React plugin, Tailwind plugin, `@` → `src` alias |
| TypeScript | Project references from the Vite template; `paths` `@/*` in `tsconfig.json` and `tsconfig.app.json` (no `baseUrl`, removed in TS 7). Strict by default (verified: implicit `any` is rejected). |
| Tailwind CSS v4 | **Configured.** `@import "tailwindcss"` in `src/index.css`, no config file, theme through `@theme inline` |
| shadcn/ui | **Configured.** `components.json`: style `radix-nova`, Tailwind v4, CSS variables, base colour neutral, lucide icons, aliases `@/components`, `@/lib/utils`, `@/components/ui`, `@/hooks` |
| Glassy UI | **Installed** (below); theme set by `GlassProvider defaultTheme="dark"` and `<html data-lg-theme="dark">` |
| GSAP | `src/lib/gsap.ts` registers `useGSAP`, ScrollTrigger, Flip, Observer, SplitText once; exports `mediaConditions` for `gsap.matchMedia()` |
| Lenis | `src/components/providers/smooth-scroll.tsx`: one instance, reference options, driven by `gsap.ticker`, feeds `ScrollTrigger.update`; off under reduced motion; `useLenis()` hook |
| Motion | `MotionConfig reducedMotion="user"` in `AppProviders` |
| Anime.js | `src/lib/anime.ts` entry point; scope/revert pattern documented |
| Motion tokens | `src/lib/motion-tokens.ts`: eases (GSAP name + bezier), durations, staggers, Lenis and anchor-scroll settings from the reference |
| Lint | `.oxlintrc.json` ignores `.claude/**` and `dist/**` |
| `index.html` | Live site's title, description, author, OG and Twitter tags; `class="dark"` |
| `.gitignore` | Existing entries kept; Vite's entries added |

## 6. Glassy UI components installed
Through `npx shadcn@4.14.1 add @glassyui/<name>` into `src/components/glassyui/`:

| Component | For (reference element) |
|---|---|
| glass-provider | Shared theme, quality, reduced-motion and reduced-transparency preferences |
| glass-surface | The frosted “Let's Connect” pill (reference: `backdrop-filter: blur(10px)`) |
| glass-button | CTA buttons (contact submit, “Let's be creative”) |
| glass-dialog | Contact modal (“Get in touch”) |
| glass-sheet | Case-study side bar for projects (reference: `.case-study-side-bar`) |
| glass-input, glass-textarea | Contact form fields |
| glass-toast | Form feedback (the reference uses `alert()`) |
| glass-panel | Installed automatically as a dependency of dialog/sheet |

Considered and left out until a section needs it: glass-laptop and
glass-phone-duo (device mockups for project images; the reference uses device
photos), glass-header (the reference has no header bar), glass-tabs, glass-menu,
templates, the theme restyle packs.

## 7. Folder organisation
Created: `src/data`, `src/lib`, `src/hooks`, `src/components/{providers,ui,glassyui}`,
`src/pages`, `src/assets/images`, `docs/existing-site`. Planned for Phase 2
(created with their first file): `components/{layout,navigation,sections,animations,three}`.
See `CLAUDE.md` › Project architecture.

`src/pages/setup-check.tsx` and `setup-check-three.tsx` are a **temporary**
verification page using every library once. Delete them in Phase 2.

## 8. Verification

| Check | Result |
|---|---|
| `npm run typecheck` (`tsc -b`) | Pass, 0 errors |
| `npm run build` | Pass. Main chunk 636 kB (222 kB gzip), lazy three.js chunk 918 kB (242 kB gzip), CSS 149 kB (26 kB gzip). Vite warns about chunks over 500 kB. The setup page imports every library at once, so this is not representative. |
| `npm run lint` | 0 errors, 4 warnings: 3 `only-export-components` in generated shadcn/Glassy files, and 1 deliberate `set-state-in-effect` in `SmoothScroll` |
| Dev server (`npm run dev`) | Serves 200 at http://localhost:5173 |
| Browser check, dev and production build (Chromium; 1440×900, 390×844, 1440×900 with reduced motion) | All libraries report ready (GSAP+ScrollTrigger, Motion, Anime.js, Lenis, Glassy and shadcn buttons, R3F canvas). Lenis is off under reduced motion, as intended. **No console errors**, no page errors, no horizontal overflow. |
| Console warnings | `THREE.Clock … deprecated` (comes from R3F 9.8 internals with three 0.187; upstream, harmless); SwiftShader GPU-stall notices (test machine only); Motion's notice when reduced motion is on (expected) |
| Static files | `/vishnu-bhardwaj-resume.pdf` serves `application/pdf` |
| Dependency health | No unmet peers, single React, 0 vulnerabilities |
| Skills | 17 directories with valid `SKILL.md` frontmatter, all 17 listed by Claude Code in this session; `skills-lock.json` has 17 entries |

## 9. Environment changes made during setup
- A personal cloud environment **`vishnu-portfolio`** was created, and this session
  moved onto it. It allowlists vishnu-bhardwaj-lac.vercel.app, www.meermohsin.me,
  meermohsin.me, glassyui.com, www.glassyui.com, skills.sh, www.skills.sh and
  ui.shadcn.com, on top of the default package registries. Future sessions for
  this repository should use it.
- Global install in this container only: `agent-browser`.

## 10. Unresolved issues and manual steps
1. **Original source code of the live site is missing.** If it exists somewhere
   (another repository, a local folder), add it: it holds the mascot,
   carousel and theme logic, which were only documented here, not recovered.
2. **Motion MCP server:** to make the `motion` skill work, allow `mcp.motion.dev`
   in the environment and run `npx motion-ai` (it registers the hosted MCP
   server in the agent config), or accept working from Motion's docs.
3. **Decisions needed before Phase 2:**
   - Which live-site features carry over: the theme toggle (the reference is
     dark-only), the BYTE mascot, the draggable carousel, the services marquee
     with Pause.
   - How to fill reference sections that have no real content: Blog/journal and
     Awards. Omit, or map to experience. Nothing will be invented.
   - Typefaces: the reference uses Stack Sans Headline and Ruthie (both OFL) plus
     Neue Montreal (commercial, cannot be copied). Choose our own pairing.
   - Imagery: the reference relies on its own 3D models, photos and a portrait
     treatment. Ours needs original 3D or imagery, and Vishnu's portrait.
   - Contact form backend (the live site uses mailto only).
   - Whether all 11 projects go in the pinned work gallery.
4. Add an SPA rewrite on the hosting platform so `/project/:slug` deep links work.
5. Reference `.reanimate/` evidence is local to this container and git-ignored;
   it is lost when the container is reclaimed. Re-capture as needed (commands in
   `REFERENCE_ANALYSIS.md`).
