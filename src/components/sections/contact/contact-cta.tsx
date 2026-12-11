import { useRef } from 'react'

import { contact } from '@/data/profile'
import { gsap, mediaConditions, SplitText, useGSAP } from '@/lib/gsap'
import { contactMotion } from '@/lib/motion-tokens'

interface ContactCtaProps {
  onOpen: () => void
}

/**
 * Closing call to action (REFERENCE_ANALYSIS.md §11): a large title whose
 * characters flip up out of blur and red, and a round button with a turning
 * ring that opens the contact dialog.
 */
export function ContactCta({ onOpen }: ContactCtaProps) {
  const root = useRef<HTMLElement>(null)

  useGSAP(
    () => {
      const mm = gsap.matchMedia()
      mm.add(mediaConditions.motion, () => {
        const { y, rotateX, scale, blur, start, ...tween } = contactMotion.ctaChars
        const split = SplitText.create('[data-cta-title]', { type: 'lines,chars', charsClass: 'char', aria: 'auto' })
        gsap.from(split.chars, {
          y,
          rotateX,
          scale,
          opacity: 0,
          filter: `blur(${blur}px)`,
          color: '#990000',
          transformPerspective: 600,
          ...tween,
          scrollTrigger: { trigger: root.current, start },
        })
      })
    },
    { scope: root },
  )

  return (
    <section
      ref={root}
      id="contact"
      tabIndex={-1}
      aria-labelledby="contact-title"
      className="relative flex min-h-svh flex-col items-center justify-center gap-[8vh] bg-ink px-[3%] py-[16vh] text-center outline-none"
    >
      <h2 id="contact-title" data-cta-title className="type-hero type-caps max-w-[12ch] text-ember">
        {contact.heading}
      </h2>
      <p className="type-lead max-w-[48ch] text-bone">{contact.body}</p>
      <button
        type="button"
        onClick={onOpen}
        aria-haspopup="dialog"
        className="group relative grid size-[150px] place-items-center rounded-full focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-bone"
      >
        <span
          aria-hidden
          className="absolute inset-0 rounded-full border-2 border-dashed border-ember motion-safe:animate-[spin_12s_linear_infinite] motion-safe:group-hover:animate-[spin_3s_linear_infinite]"
        />
        <span className="type-small relative font-medium text-bone uppercase">{contact.cta}</span>
      </button>
    </section>
  )
}
