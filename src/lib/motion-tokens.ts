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
