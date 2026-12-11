/**
 * The single place GSAP and its plugins are imported and registered.
 * Import gsap, ScrollTrigger, Flip, SplitText, Observer and useGSAP from here,
 * never from 'gsap/*' directly, so plugins are registered exactly once.
 */
import { useGSAP } from '@gsap/react'
import { gsap } from 'gsap'
import { Flip } from 'gsap/Flip'
import { Observer } from 'gsap/Observer'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { SplitText } from 'gsap/SplitText'

gsap.registerPlugin(useGSAP, ScrollTrigger, Flip, Observer, SplitText)

/** Media query conditions for gsap.matchMedia(); keep motion behind `motion`. */
export const mediaConditions = {
  motion: '(prefers-reduced-motion: no-preference)',
  reduce: '(prefers-reduced-motion: reduce)',
  desktop: '(min-width: 801px)',
  mobile: '(max-width: 800px)',
} as const

export { Flip, gsap, Observer, ScrollTrigger, SplitText, useGSAP }
