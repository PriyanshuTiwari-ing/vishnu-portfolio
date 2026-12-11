import { useRef } from 'react'

import { chrome, profile } from '@/data/profile'
import { gsap, mediaConditions, ScrollTrigger, useGSAP } from '@/lib/gsap'
import { chromeMotion, heroMotion } from '@/lib/motion-tokens'

interface ConnectPillProps {
  delay?: number
  /** Opens the contact dialog; falls back to the #contact anchor. */
  onOpen?: () => void
}

/**
 * The fixed glass pill at bottom right (reference `.cta-connect`): magnetic on
 * desktop, slides out while scrolling down past 100px and returns on scroll up.
 */
export function ConnectPill({ delay = heroMotion.delay, onOpen }: ConnectPillProps) {
  const root = useRef<HTMLDivElement>(null)

  const { contextSafe } = useGSAP(
    () => {
      const mm = gsap.matchMedia()
      mm.add(mediaConditions.motion, () => {
        gsap.fromTo(
          root.current,
          { opacity: 0 },
          { opacity: 1, ...chromeMotion.pill.fade, delay: delay >= heroMotion.delayAfterIntro ? heroMotion.delayAfterIntroLate : delay },
        )
        const { hide } = chromeMotion.pill
        let last = window.scrollY
        const trigger = ScrollTrigger.create({
          start: 0,
          end: 'max',
          onUpdate: (self) => {
            const y = self.scroll()
            const out = y > last && y > hide.after
            gsap.to(root.current, { xPercent: out ? hide.xPercent : 0, duration: hide.duration, ease: hide.ease, overwrite: true })
            last = y
          },
        })
        // A keyboard user tabbing to the hidden pill gets it back on screen.
        const el = root.current
        const reveal = () => gsap.to(el, { xPercent: 0, duration: hide.duration, ease: hide.ease, overwrite: true })
        el?.addEventListener('focusin', reveal)
        return () => {
          trigger.kill()
          el?.removeEventListener('focusin', reveal)
        }
      })
    },
    { scope: root, dependencies: [delay] },
  )

  const fine = () => window.matchMedia(`${mediaConditions.desktop} and (pointer: fine) and ${mediaConditions.motion}`).matches

  const onMove = contextSafe((e: React.PointerEvent<HTMLAnchorElement>) => {
    if (!fine()) return
    const r = e.currentTarget.getBoundingClientRect()
    const { magnet, follow } = chromeMotion.pill
    gsap.to(e.currentTarget, { x: (e.clientX - r.left - r.width / 2) * magnet, y: (e.clientY - r.top - r.height / 2) * magnet, ...follow })
  })
  const onLeave = contextSafe((e: React.PointerEvent<HTMLAnchorElement>) => {
    gsap.to(e.currentTarget, { x: 0, y: 0, ...chromeMotion.pill.release })
  })

  return (
    <div ref={root} className="fixed right-[2%] bottom-[10%] z-[1000] max-[800px]:bottom-[8%]">
      <a
        href="#contact"
        onClick={(e) => {
          if (!onOpen) return
          e.preventDefault()
          onOpen()
        }}
        onPointerMove={onMove}
        onPointerLeave={onLeave}
        className="flex items-center gap-3 border border-[rgba(230,225,225,0.486)] px-2 py-1.5 text-bone backdrop-blur-[10px] transition-colors duration-500 hover:border-[rgba(221,8,8,0.486)] hover:bg-[#cf0808] hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-bone"
      >
        <span className="relative size-9 overflow-hidden bg-ink">
          <img src={profile.avatar.src} alt="" width={160} height={160} className="relative z-[1] size-full object-cover" />
        </span>
        <span className="flex flex-col leading-tight">
          <span className="type-meta flex items-center gap-1.5 normal-case">
            {profile.availability}
            <span aria-hidden className="size-1.5 rounded-full bg-ember" />
          </span>
          <span className="type-small font-medium">{chrome.talk}</span>
        </span>
      </a>
    </div>
  )
}
