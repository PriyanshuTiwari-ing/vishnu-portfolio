import { useRef } from 'react'

import { experience, experienceSection } from '@/data/experience'
import { gsap, mediaConditions, SplitText, useGSAP } from '@/lib/gsap'
import { processMotion } from '@/lib/motion-tokens'
import { cn } from '@/lib/utils'

/**
 * Experience, in the reference's process layout (REFERENCE_ANALYSIS.md §8):
 * a heading and intro whose words rise in, then one box per role, alternating
 * left and right, each rising with its title and text words following. A red
 * light beam drifts up behind them at a slower rate (CSS gradient in the
 * place of the reference's photograph).
 */
export function Experience() {
  const root = useRef<HTMLElement>(null)

  useGSAP(
    () => {
      const mm = gsap.matchMedia()
      mm.add(mediaConditions.motion, () => {
        const { heading, intro, box, boxTitle, boxText, beamParallax } = processMotion

        gsap.to('[data-beam]', {
          yPercent: beamParallax,
          ease: 'none',
          scrollTrigger: { trigger: root.current, start: 'top bottom', end: 'bottom top', scrub: true },
        })

        const words = (target: Element | string | null) => SplitText.create(target, { type: 'words', aria: 'none' }).words
        const reverse = 'play none none reverse'

        gsap.from(words('[data-exp-heading] [data-line]'), {
          opacity: 0,
          y: heading.y,
          filter: 'blur(4px)',
          stagger: heading.stagger,
          duration: heading.duration,
          ease: heading.ease,
          scrollTrigger: { trigger: '[data-exp-heading]', start: heading.start, toggleActions: reverse },
        })
        gsap.from(words('[data-exp-intro]'), {
          opacity: 0,
          y: intro.y,
          stagger: intro.stagger,
          duration: intro.duration,
          ease: intro.ease,
          scrollTrigger: { trigger: '[data-exp-intro]', start: intro.start, toggleActions: reverse },
        })

        gsap.utils.toArray<HTMLElement>('[data-exp-box]').forEach((el) => {
          gsap
            .timeline({ scrollTrigger: { trigger: el, start: box.start, toggleActions: reverse } })
            .from(el, { y: box.y, opacity: 0, duration: box.duration, ease: box.ease })
            .from(
              words(el.querySelector('[data-exp-title]')),
              { y: boxTitle.y, opacity: 0, stagger: boxTitle.stagger, duration: boxTitle.duration, ease: boxTitle.ease },
              `-=${boxTitle.overlap}`,
            )
            .from(
              el.querySelectorAll('[data-exp-text]'),
              { y: boxText.y, opacity: 0, stagger: boxText.stagger * 10, duration: boxText.duration, ease: boxText.ease },
              `-=${boxText.overlap}`,
            )
        })
      })
    },
    { scope: root },
  )

  return (
    <section
      ref={root}
      id="experience"
      tabIndex={-1}
      aria-labelledby="experience-title"
      className="relative overflow-hidden bg-ink px-[3%] py-[18vh] outline-none"
    >
      <div
        data-beam
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-0 h-[130%] bg-[radial-gradient(ellipse_18%_60%_at_50%_45%,rgb(214_4_7/0.55),rgb(153_0_0/0.25)_45%,transparent_75%)]"
      />

      <div className="relative">
        <p className="type-meta text-bone/70 uppercase">{experienceSection.eyebrow}</p>
        <h2 id="experience-title" data-exp-heading className="type-section type-caps mt-6 max-w-[18ch] text-bone">
          {experienceSection.heading.map((line, i) => (
            <span key={line} data-line className={cn('block', i === 1 && 'text-ember')}>
              {line}
            </span>
          ))}
        </h2>
        <p data-exp-intro className="type-lead mt-8 max-w-[48ch] text-bone">
          {experienceSection.intro}
        </p>
      </div>

      <ol className="relative mt-[16vh] flex flex-col gap-[12vh]">
        {experience.map((item, i) => (
          <li
            key={item.id}
            id={`experience-${item.id}`}
            data-exp-box
            className={cn(
              'flex flex-col gap-4 border-t border-bone/20 pt-6 min-[801px]:w-[46%]',
              i % 2 === 1 && 'min-[801px]:self-end',
            )}
          >
            <p data-exp-text className="type-meta flex flex-wrap gap-x-4 text-bone/70 uppercase">
              <span className="text-bone">{item.marker}</span>
              <span>{item.category}</span>
            </p>
            <h3 data-exp-title className="type-subheading font-editorial text-ember italic">
              {item.role}
            </h3>
            {(item.organization || item.period) && (
              <p data-exp-text className="type-small text-bone">
                {[item.organization, item.period].filter(Boolean).join(' · ')}
              </p>
            )}
            {item.focus && (
              <p data-exp-text className="type-small text-bone/80">
                {item.focus}
              </p>
            )}
            {item.description && (
              <p data-exp-text className="type-body max-w-[56ch] text-bone">
                {item.description}
              </p>
            )}
            {item.highlights && (
              <ul data-exp-text className="grid gap-2 min-[500px]:grid-cols-2">
                {item.highlights.map((h) => (
                  <li key={h.title} className="type-small text-bone">
                    <span className="font-medium">{h.title}</span>
                    <span className="block text-bone/70">{h.detail}</span>
                  </li>
                ))}
              </ul>
            )}
            {item.flow && (
              <ol data-exp-text className="type-meta flex flex-wrap gap-2 text-bone uppercase">
                {item.flow.map((step, n) => (
                  <li key={step}>
                    {step}
                    {n < (item.flow?.length ?? 0) - 1 && <span aria-hidden> →</span>}
                  </li>
                ))}
              </ol>
            )}
            {item.stack.length > 0 && (
              <ul data-exp-text className="type-meta flex flex-wrap gap-2 text-bone/80 uppercase">
                {item.stack.map((s) => (
                  <li key={s} className="rounded-full border border-bone/30 px-3 py-1">
                    {s}
                  </li>
                ))}
              </ul>
            )}
          </li>
        ))}
      </ol>
    </section>
  )
}
