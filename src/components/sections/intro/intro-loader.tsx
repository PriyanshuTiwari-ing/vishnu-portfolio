import { lazy, Suspense, useRef } from 'react'

import { gsap, useGSAP } from '@/lib/gsap'
import { introMotion } from '@/lib/motion-tokens'

const BurnCanvas = lazy(() => import('./burn-canvas'))

interface IntroLoaderProps {
  onDone: () => void
}

/**
 * First-visit intro (REFERENCE_ANALYSIS.md §3): a blood-red field with a
 * three-digit counter 000 → 100, which fades while the field burns away from
 * the bottom. Shown once per session and never under reduced motion (the
 * parent decides). Decorative, so hidden from assistive tech; the page under
 * it is already in the accessibility tree.
 */
export function IntroLoader({ onDone }: IntroLoaderProps) {
  const root = useRef<HTMLDivElement>(null)
  const counter = useRef<HTMLParagraphElement>(null)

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
    },
    { scope: root },
  )

  return (
    <div ref={root} aria-hidden className="fixed inset-0 z-[5000] overflow-hidden">
      <Suspense fallback={<div className="absolute inset-0 bg-blood" />}>
        <BurnCanvas onDone={onDone} />
      </Suspense>
      <p
        ref={counter}
        className="type-counter absolute inset-0 flex items-center justify-center text-ink"
      >
        000
      </p>
    </div>
  )
}
