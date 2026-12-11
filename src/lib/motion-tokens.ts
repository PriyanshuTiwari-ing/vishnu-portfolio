/**
 * Motion tokens shared by GSAP, Motion and Anime.js, so the same interaction
 * feels the same whichever engine runs it.
 *
 * Values are taken from the reference site's own code (see REFERENCE_ANALYSIS.md):
 * read them from there before adding new ones.
 */

/**
 * GSAP ease names used by the reference, with the closest cubic-bezier for Motion/CSS.
 * GSAP power2/3/4 = cubic/quart/quint. Beziers approximate GSAP's curves closely, not exactly.
 */
export const ease = {
  /** Char/number reveals, CTA headline. */
  expoOut: { gsap: 'expo.out', bezier: [0.16, 1, 0.3, 1] },
  /** Word reveals, cards entering. */
  power4Out: { gsap: 'power4.out', bezier: [0.22, 1, 0.36, 1] },
  /** Hero lines, magnetic button, most small UI tweens. */
  power3Out: { gsap: 'power3.out', bezier: [0.25, 1, 0.5, 1] },
  /** Contact modal and blog modal clip-path wipes, menu bars. */
  power4InOut: { gsap: 'power4.inOut', bezier: [0.83, 0, 0.17, 1] },
  /** Loader transition shader uniform. */
  power2InOut: { gsap: 'power2.inOut', bezier: [0.65, 0, 0.35, 1] },
  /** Scroll-scrubbed timelines: always linear so scroll maps 1:1. */
  none: { gsap: 'none', bezier: [0, 0, 1, 1] },
} as const

/** Durations in seconds, as used by the reference. */
export const duration = {
  menuLine: 0.35,
  wordIn: 0.8,
  charIn: 1.2,
  linesIn: 1.5,
  modalWipe: 1.2,
  modalClose: 1,
  blogImage: 1.6,
  loaderTransition: 3,
} as const

/** Stagger steps in seconds. */
export const stagger = {
  chars: 0.03,
  ctaChars: 0.01,
  words: 0.05,
  paragraphWords: 0.015,
  lines: 0.03,
} as const

/** Lenis settings copied from the reference. */
export const lenisOptions = {
  duration: 1.2,
  wheelMultiplier: 1,
  touchMultiplier: 1,
  /** easeOutExpo, as the reference defines it. */
  easing: (t: number) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
} as const

/** Anchor scrolls in the reference: easeOutQuart over 2.5s (1.5s under 768px). */
export const anchorScroll = {
  duration: 2.5,
  durationMobile: 1.5,
  easing: (t: number) => 1 - Math.pow(1 - t, 4),
} as const

/**
 * Hero entrance and marquee (REFERENCE_ANALYSIS.md §4, read from the
 * reference's code). `delay` is the return-visit delay. After the intro the
 * reference waits 8.5 s (9 s for the face, ledger icons and pill) while its
 * 3D emblem fills the gap; we have no emblem, so the hero follows the burn
 * (introMotion.heroDelay) and keeps the reference's 0.5 s offset.
 */
export const heroMotion = {
  delay: 0.1,
  delayAfterIntro: 6,
  delayAfterIntroLate: 6.5,
  face: { from: { yPercent: 5, scale: 0.9, brightness: 0 }, duration: 3.5 },
  marqueeIn: { duration: 2 },
  introLines: { duration: 1.5, stagger: 0.01, ease: 'power3.out', blur: 4 },
  factLines: { duration: 1.5, stagger: 0.03, ease: 'power3.out', blur: 4 },
  background: { duration: 3 },
  /** GSAP horizontalLoop helper defaults: speed 1 = 100 px/s, 30 px gap. */
  marquee: { pixelsPerSecond: 100, gap: 30 },
  /** Observer.onChangeY: timeScale ±6.25 over 0.2 s, back to ±1 over 1 s after 0.3 s. */
  marqueeBoost: { scale: 6.25, rampIn: 0.2, hold: 0.3, settle: 1 },
} as const

/** Persistent chrome (REFERENCE_ANALYSIS.md "Persistent chrome"). */
export const chromeMotion = {
  navIn: { duration: 0.8, stagger: 0.03, ease: 'power3.out' },
  navToggle: { duration: 0.35, ease: 'power3.out' },
  /** Nav chars come back after this long without scrolling. */
  navIdleShow: 3,
  /** Ledger plus icons: rotation in degrees per pixel scrolled. */
  ledgerRotatePerPx: 0.3,
  ledgerIn: { duration: 1, ease: 'power3.out' },
  pill: {
    /**
     * The reference tweens opacity and x in 0.5 s, but `.cta-connect` also has
     * `transition: 2s cubic-bezier(.075,.82,.165,1)` (circ.out), so on screen
     * both take ~2 s. We tween what is seen. Measured fade: 1.6-2 s.
     */
    fade: { duration: 2, ease: 'circ.out' },
    magnet: 0.2,
    follow: { duration: 0.4, ease: 'power3.out' },
    release: { duration: 0.8, ease: 'elastic.out(1, 0.4)' },
    hide: { xPercent: 300, duration: 2, ease: 'circ.out', after: 100 },
  },
  menu: {
    bars: { duration: 0.8, stagger: 0.06, ease: 'power4.inOut' },
    lines: { duration: 0.35, ease: 'power3.inOut' },
    links: { duration: 0.8, stagger: 0.03, ease: 'power4.out', blur: 4 },
  },
} as const

/**
 * Intro loader (REFERENCE_ANALYSIS.md §3, read from the reference's code).
 * Counter 000→100 over 3.5 s power2.inOut; the burn transition starts at
 * 2.9 s and runs 3 s power2.inOut. The reference then waits until 8.5 s
 * while its 3D emblem (not ported) holds the screen; without it we start the
 * hero as soon as the burn ends.
 */
export const introMotion = {
  counter: { duration: 3.5, ease: 'power2.inOut' },
  counterFade: { duration: 1.45, ease: 'power3.out' },
  burnAt: 2.9,
  burn: { duration: 3, ease: 'power2.inOut' },
  heroDelay: 6,
  storageKey: 'loaderPlayed',
} as const

/** About (§5). */
export const aboutMotion = {
  titleLetters: { duration: 1.2, ease: 'power3.out', stagger: { each: 0.05, from: 'random' }, start: 'top 50%' },
  cinematicWords: { duration: 3, ease: 'power4.out', stagger: { each: 0.05, from: 'random' }, start: 'top 85%', y: 50, blur: 2 },
  factChars: { duration: 1.4, ease: 'expo.out', stagger: { each: 0.04, from: 'random' }, y: 50, blur: 4 },
  factWords: { duration: 1, ease: 'power4.out', stagger: { each: 0.05, from: 'random' }, y: 20, blur: 4, overlap: 0.8 },
} as const

/** Services pinned scene (§6). */
export const servicesMotion = {
  /** Heading characters grow to the marquee size while the intro box scrolls. */
  headingGrowStagger: 0.1,
  pin: { length: 690, scrub: 0.7 },
  gridDraw: { duration: 3, stagger: 0.11 },
  headingExit: { yPercent: -130, delay: 0.5, stagger: 0.1 },
  wordIn: { stagger: 0.03, duration: 1 },
  pointsIn: { stagger: 0.04, duration: 0.6 },
  wordOut: { stagger: 0.02, duration: 1, gap: 0.2 },
  fall: { rise: 2, open: 0.6, linesStagger: 0.04 },
} as const

/** Work card stack (§7). */
export const workMotion = {
  scrub: 0.15,
  /** Card placement by offset from the current card (top as % of the stage). */
  cardStates: {
    current: { top: 25, scale: 1, opacity: 1 },
    previous: { top: -10, scale: 0.3, opacity: 0.4 },
    gone: { top: -25, scale: 0, opacity: 0 },
    next: { top: 60, scale: 0.3, opacity: 0.4 },
    later: { top: 80, scale: 0.1, opacity: 0.1 },
  },
  cardTo: { duration: 0.6, ease: 'power3.out' },
  bg: { out: 0.25, in: 0.6, toggle: 0.5 },
  title: { y: 40, stagger: 0.035, duration: 0.45, ease: 'power2.out' },
  desc: { stagger: 0.018, duration: 0.35, overlap: 0.2 },
  ringRadius: 35,
  view: { in: 0.4, out: 0.6, ease: 'power2.out' },
  sheet: { open: 1.7, close: 1.5, ease: 'power4.inOut', dim: 0.3 },
  sheetImage: { duration: 2.5, ease: 'power4.inOut' },
  sheetText: { y: 50, duration: 1.2, delay: 0.8, stagger: 0.12, ease: 'power3.out' },
  sheetTags: { y: 20, scale: 0.9, duration: 0.6, delay: 1, stagger: 0.05, ease: 'power3.out' },
  sheetGallery: { y: 80, duration: 1.2, delay: 1.2, stagger: 0.12, ease: 'power4.out' },
} as const

/** Process / experience (§8). */
export const processMotion = {
  heading: { y: 80, stagger: 0.05, duration: 0.8, ease: 'power4.out', start: 'top 75%' },
  intro: { y: 40, stagger: 0.015, duration: 0.7, ease: 'power3.out', start: 'top 80%' },
  box: { y: 120, duration: 0.8, ease: 'power4.out', start: 'top 80%' },
  boxTitle: { y: 60, stagger: 0.05, duration: 0.5, ease: 'power4.out', overlap: 0.4 },
  boxText: { y: 30, stagger: 0.015, duration: 0.4, ease: 'power3.out', overlap: 0.35 },
  beamParallax: -20,
} as const

/** Contact CTA and dialog (§11). */
export const contactMotion = {
  ctaChars: { y: 150, rotateX: -90, scale: 0.7, blur: 4, duration: 0.8, stagger: 0.01, ease: 'expo.out', start: 'top 75%' },
  modalOpen: { duration: 1.2, ease: 'power4.inOut' },
  modalContent: { y: 60, stagger: 0.08, duration: 0.8, delay: 0.35, ease: 'power3.out' },
  modalClose: { duration: 1, ease: 'power4.inOut' },
} as const

/** Footer (§12): marquee out and back, monogram turn. */
export const footerMotion = {
  marqueeOut: 50,
  marqueeBack: 40,
  logoTurn: 8,
  logoHoverScale: 6,
} as const
