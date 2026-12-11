import { useRef } from 'react'

import { about, profile } from '@/data/profile'
import { gsap, mediaConditions, SplitText, useGSAP } from '@/lib/gsap'
import { aboutMotion } from '@/lib/motion-tokens'

/**
 * About (REFERENCE_ANALYSIS.md §5): a cinematic red title whose letters grow
 * in from random order, a paragraph whose words rise out of blur, then the
 * facts: large numerals with a short line each. The reference's title is a
 * slogan; ours is Vishnu's role, with the second word as the editorial accent
 * in the place of the reference's script word.
 */
export function About() {
  const root = useRef<HTMLElement>(null)
  const [lead, ...rest] = profile.role.split(' ')
  const accent = rest.join(' ')

  useGSAP(
    () => {
      const mm = gsap.matchMedia()
      mm.add(mediaConditions.motion, () => {
        const { titleLetters, cinematicWords, factChars, factWords } = aboutMotion
        const title = SplitText.create('[data-about-title] [data-split]', { type: 'chars', aria: 'none' })
        gsap.from(title.chars, {
          opacity: 0,
          scale: 0.5,
          transformOrigin: '50% 100%',
          duration: titleLetters.duration,
          ease: titleLetters.ease,
          stagger: titleLetters.stagger,
          scrollTrigger: { trigger: '[data-about-title]', start: titleLetters.start },
        })

        const words = SplitText.create('[data-about-text] p', { type: 'words', aria: 'none' })
        gsap.fromTo(
          words.words,
          { opacity: 0, y: cinematicWords.y, filter: `blur(${cinematicWords.blur}px)`, transformOrigin: '50% 100%' },
          {
            opacity: 1,
            y: 0,
            filter: 'blur(0px)',
            duration: cinematicWords.duration,
            ease: cinematicWords.ease,
            stagger: cinematicWords.stagger,
            scrollTrigger: { trigger: '[data-about-text]', start: cinematicWords.start, once: true },
          },
        )

        gsap.utils.toArray<HTMLElement>('[data-fact]').forEach((box) => {
          const chars = SplitText.create(box.querySelector('[data-fact-number]'), { type: 'chars', aria: 'none' })
          const label = SplitText.create(box.querySelector('[data-fact-label]'), { type: 'words', aria: 'none' })
          gsap
            .timeline({ scrollTrigger: { trigger: box, start: 'top center', once: true } })
            .fromTo(
              chars.chars,
              { opacity: 0, y: factChars.y, filter: `blur(${factChars.blur}px)` },
              { opacity: 1, y: 0, filter: 'blur(0px)', duration: factChars.duration, ease: factChars.ease, stagger: factChars.stagger },
            )
            .fromTo(
              label.words,
              { opacity: 0, y: factWords.y, filter: `blur(${factWords.blur}px)` },
              { opacity: 1, y: 0, filter: 'blur(0px)', duration: factWords.duration, ease: factWords.ease, stagger: factWords.stagger },
              `-=${factWords.overlap}`,
            )
        })
      })
    },
    { scope: root },
  )

  return (
    <section ref={root} id="about" tabIndex={-1} aria-labelledby="about-title" className="relative overflow-hidden bg-ink px-[3%] pt-[18vh] pb-[12vh] outline-none">
      <h2 id="about-title" data-about-title aria-label={profile.role} className="type-hero type-caps flex flex-col items-center text-center text-ember">
        <span data-split aria-hidden>
          {lead}
        </span>
        <span data-split aria-hidden className="type-editorial -mt-[0.15em] block normal-case">
          {accent}
        </span>
      </h2>

      <div data-about-text className="type-lead mx-auto mt-[12vh] max-w-[70ch] text-center text-bone uppercase min-[1440px]:text-ember">
        <p>{about.lead}</p>
        {about.paragraphs.map((paragraph) => (
          <p key={paragraph} className="mt-[1em]">
            {paragraph}
          </p>
        ))}
      </div>

      <dl className="mt-[18vh] flex flex-col">
        {about.stats.map((stat) => (
          <div
            key={stat.label}
            data-fact
            className="grid grid-cols-[1fr_1fr] items-center border-t border-bone/15 py-[4vh] last:border-b"
          >
            <dd data-fact-number className="type-section order-first font-editorial text-ember italic [--type-tracking:0em]">
              {String(stat.value).padStart(2, '0')}
            </dd>
            <dt data-fact-label className="type-lead text-bone">
              {stat.label}
            </dt>
          </div>
        ))}
      </dl>
    </section>
  )
}
