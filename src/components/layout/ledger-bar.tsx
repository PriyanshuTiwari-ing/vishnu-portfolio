import { Plus } from 'lucide-react'
import { Fragment, useRef } from 'react'

import { experienceSection } from '@/data/experience'
import { gsap, mediaConditions, ScrollTrigger, useGSAP } from '@/lib/gsap'
import { chromeMotion, heroMotion } from '@/lib/motion-tokens'

interface LedgerBarProps {
  delay?: number
}

/**
 * Fixed bar along the bottom edge (reference `.fixed-bar-ledger`), carrying
 * Vishnu's own working words in place of the reference's. The plus marks pop in
 * after the hero and then turn with every pixel scrolled (0.3° per px).
 */
export function LedgerBar({ delay = heroMotion.delay }: LedgerBarProps) {
  const root = useRef<HTMLDivElement>(null)
  const words = experienceSection.howIWork.flow

  useGSAP(
    () => {
      const mm = gsap.matchMedia()
      mm.add(mediaConditions.motion, () => {
        const at = delay >= heroMotion.delayAfterIntro ? heroMotion.delayAfterIntroLate : delay
        // The words come in with the icons, so the bar is not visible through the intro's burn.
        gsap.fromTo(root.current, { autoAlpha: 0 }, { autoAlpha: 1, ...chromeMotion.ledgerIn, delay: at })
        gsap.fromTo(
          '[data-ledger-plus]',
          { rotation: 90, scale: 0 },
          { rotation: 0, scale: 1, ...chromeMotion.ledgerIn, delay: delay >= heroMotion.delayAfterIntro ? heroMotion.delayAfterIntroLate : delay },
        )
        const icons = gsap.utils.toArray<SVGElement>('[data-ledger-plus] svg')
        const setRotation = icons.map((icon) => gsap.quickSetter(icon, 'rotation', 'deg'))
        let last = window.scrollY
        let angle = 0
        const trigger = ScrollTrigger.create({
          start: 0,
          end: 'max',
          onUpdate: (self) => {
            angle += (self.scroll() - last) * chromeMotion.ledgerRotatePerPx
            last = self.scroll()
            setRotation.forEach((set) => set(angle))
          },
        })
        return () => trigger.kill()
      })
    },
    { scope: root, dependencies: [delay] },
  )

  return (
    <div
      ref={root}
      aria-hidden
      className="type-small pointer-events-none fixed inset-x-0 bottom-[1%] z-[900] flex items-center justify-around font-light text-bone uppercase"
    >
      <span data-ledger-plus className="inline-flex">
        <Plus className="size-[1.4em]" strokeWidth={1} />
      </span>
      {words.map((word) => (
        <Fragment key={word}>
          <span>{word}</span>
          <span data-ledger-plus className="inline-flex">
            <Plus className="size-[1.4em]" strokeWidth={1} />
          </span>
        </Fragment>
      ))}
    </div>
  )
}
