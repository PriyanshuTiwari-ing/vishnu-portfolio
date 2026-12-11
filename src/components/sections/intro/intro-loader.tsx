import { lazy, Suspense, useEffect, useRef, useState } from 'react'

import { gsap, useGSAP } from '@/lib/gsap'
import { introMotion } from '@/lib/motion-tokens'

import type { BurnState } from './burn-canvas'

const BurnCanvas = lazy(() => import('./burn-canvas'))

interface IntroLoaderProps {
  onDone: () => void
}

/**
 * First-visit intro (REFERENCE_ANALYSIS.md §3), layered as on the
 * reference: the burn canvas (a #990000 plane) at the back; over it a
 * #990000 sheet with the script counter 000 → 100, which fades once the
 * count ends to show the canvas; on top, jittering film grain. The canvas
 * then burns away from the bottom. Shown once per session and never under reduced motion (the
 * parent decides). Decorative, so hidden from assistive tech; the page under
 * it is already in the accessibility tree.
 */
export function IntroLoader({ onDone }: IntroLoaderProps) {
  const root = useRef<HTMLDivElement>(null)
  const counter = useRef<HTMLParagraphElement>(null)
  const [burn] = useState<BurnState>(() => ({ progress: 0, start: performance.now() }))
  const done = useRef(onDone)
  useEffect(() => {
    done.current = onDone
  }, [onDone])

  useGSAP(
    () => {
      const value = { n: 0 }
      gsap.to(value, {
        n: 100,
        ...introMotion.counter,
        onUpdate: () => {
          if (counter.current) counter.current.textContent = String(Math.floor(value.n)).padStart(3, '0')
        },
        onComplete: () => {
          gsap.to(counter.current, { opacity: 0, ...introMotion.counterFade })
        },
      })
      // The reference starts its burn 2.9 s after the count starts.
      gsap.to(burn, {
        progress: 1,
        ...introMotion.burn,
        delay: introMotion.burnAt,
        // As on the reference, the intro counts as played once the burn starts.
        onStart: () => sessionStorage.setItem(introMotion.storageKey, 'true'),
        onComplete: () => done.current(),
      })
    },
    { scope: root },
  )

  return (
    <div ref={root} aria-hidden className="fixed inset-0 z-[5000] overflow-hidden">
      <Suspense fallback={<div className="absolute inset-0 bg-blood" />}>
        <BurnCanvas burn={burn} />
      </Suspense>
      <p ref={counter} className="type-counter absolute inset-0 flex items-center justify-center bg-blood text-ink select-none">
        000
      </p>
      <div className="intro-grain" />
    </div>
  )
}
