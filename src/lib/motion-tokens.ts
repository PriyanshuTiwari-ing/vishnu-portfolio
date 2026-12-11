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
 * reference's code). `delay` is the return-visit delay; after the intro
 * loader the reference waits 8.5 s (9 s for the face, ledger icons and pill).
 */
export const heroMotion = {
  delay: 0.1,
  delayAfterIntro: 8.5,
  delayAfterIntroLate: 9,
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
