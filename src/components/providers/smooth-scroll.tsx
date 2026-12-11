import Lenis from 'lenis'
import { useEffect, useState, type ReactNode } from 'react'

import { usePrefersReducedMotion } from '@/hooks/use-prefers-reduced-motion'
import { gsap, ScrollTrigger } from '@/lib/gsap'
import { LenisContext } from '@/lib/lenis-context'
import { lenisOptions } from '@/lib/motion-tokens'

/**
 * The page's only smooth-scroll instance. Lenis is driven by GSAP's ticker and
 * feeds ScrollTrigger, as on the reference, so there is one RAF loop and one
 * scroll listener for every scroll-linked animation.
 *
 * Skipped entirely under prefers-reduced-motion: the page scrolls natively.
 * Touch keeps native scrolling (`syncTouch` off), unlike the reference, so
 * mobile momentum and browser gestures are not overridden.
 */
export function SmoothScroll({ children }: { children: ReactNode }) {
  const reducedMotion = usePrefersReducedMotion()
  const [lenis, setLenis] = useState<Lenis | null>(null)

  useEffect(() => {
    if (reducedMotion) return

    const instance = new Lenis({ ...lenisOptions, smoothWheel: true, autoRaf: false })
    const offScroll = instance.on('scroll', ScrollTrigger.update)
    const tick = (time: number) => instance.raf(time * 1000)
    gsap.ticker.add(tick)
    gsap.ticker.lagSmoothing(0)
    // Publishing an external instance created here is the intended use of this effect.
    setLenis(instance)

    return () => {
      gsap.ticker.remove(tick)
      offScroll()
      instance.destroy()
      setLenis(null)
    }
  }, [reducedMotion])

  return <LenisContext.Provider value={lenis}>{children}</LenisContext.Provider>
}
