import { useRef } from 'react'

import { experienceSection } from '@/data/experience'
import { services, servicesSection } from '@/data/services'
import { gsap, mediaConditions, SplitText, useGSAP } from '@/lib/gsap'
import { aboutMotion, servicesMotion } from '@/lib/motion-tokens'

/** Our own grid for the stroke-draw (x and y as % of the stage). */
const GRID = [
  'M25 0V100',
  'M50 0V100',
  'M75 0V100',
  'M0 33.3H100',
  'M0 66.6H100',
]

/**
 * Services (REFERENCE_ANALYSIS.md §6). The intro line rises in word by word;
 * the heading's characters grow as the stage scrolls up, then the stage pins
 * (one screen per service plus the fall) and on a scrubbed timeline a grid
 * draws in, the heading leaves upward, each service name rolls in with its
 * points and rolls out, and finally a red panel rises and opens to full
 * screen with "How I work". The reference's Flip hand-off of the heading and
 * its service photographs are not reproduced (no equivalent images).
 *
 * Under reduced motion the stage does not pin and every service is a plain,
 * readable block.
 */
export function Services() {
  const root = useRef<HTMLElement>(null)

  useGSAP(
    () => {
      const mm = gsap.matchMedia()
      mm.add(mediaConditions.motion, () => {
        const stage = root.current?.querySelector<HTMLElement>('[data-services-stage]')
        if (!stage) return
        const m = servicesMotion

        const { cinematicWords: cw } = aboutMotion
        gsap.fromTo(
          SplitText.create('[data-services-intro]', { type: 'words', aria: 'none' }).words,
          { opacity: 0, y: cw.y, filter: `blur(${cw.blur}px)` },
          {
            opacity: 1,
            y: 0,
            filter: 'blur(0px)',
            duration: cw.duration,
            ease: cw.ease,
            stagger: cw.stagger,
            scrollTrigger: { trigger: '[data-services-intro]', start: cw.start, once: true },
          },
        )

        const heading = SplitText.create('[data-services-heading] [data-line]', { type: 'chars', mask: 'chars', aria: 'none' })
        gsap.fromTo(
          heading.chars,
          { fontSize: '0.25em' },
          {
            fontSize: '1em',
            ease: 'none',
            stagger: m.headingGrowStagger,
            scrollTrigger: { trigger: stage, start: 'top bottom', end: 'top top', scrub: true },
          },
        )

        const tl = gsap.timeline({
          defaults: { ease: 'none' },
          scrollTrigger: {
            trigger: stage,
            pin: true,
            start: 'top top',
            end: `+=${(services.length + 3) * 100}%`,
            scrub: m.pin.scrub,
            anticipatePin: 1,
          },
        })

        tl.fromTo(
          stage.querySelectorAll('[data-grid-line]'),
          { strokeDashoffset: 1 },
          { strokeDashoffset: 0, duration: m.gridDraw.duration, stagger: m.gridDraw.stagger },
          0,
        )
        tl.to(heading.chars, { yPercent: m.headingExit.yPercent, duration: 1, stagger: { amount: 1.2 } }, m.headingExit.delay)

        const step = 3.2
        gsap.utils.toArray<HTMLElement>('[data-service]', stage).forEach((service, i) => {
          const at = 2 + i * step
          const chars = SplitText.create(service.querySelector('[data-service-label]'), { type: 'chars', mask: 'chars', aria: 'none' }).chars
          const points = service.querySelectorAll('[data-point]')
          tl.fromTo(chars, { yPercent: 120 }, { yPercent: 0, duration: m.wordIn.duration, stagger: m.wordIn.stagger }, at)
          tl.fromTo(points, { yPercent: 120, opacity: 0 }, { yPercent: 0, opacity: 1, duration: m.pointsIn.duration, stagger: m.pointsIn.stagger }, '<')
          tl.to(chars, { yPercent: -120, duration: m.wordOut.duration, stagger: m.wordOut.stagger }, at + 2.2)
          tl.to(points, { yPercent: -120, opacity: 0, duration: m.pointsIn.duration, stagger: m.wordOut.stagger }, '<')
        })

        const fallAt = 2 + services.length * step
        const fall = stage.querySelector('[data-fall]')
        tl.fromTo(fall, { clipPath: 'inset(100% 30% 0% 30%)' }, { clipPath: 'inset(30% 30% 30% 30%)', duration: m.fall.rise }, fallAt)
        tl.to(fall, { clipPath: 'inset(0% 0% 0% 0%)', duration: m.fall.open * 2.5 })
        tl.from(stage.querySelectorAll('[data-fall-line]'), { yPercent: 100, opacity: 0, duration: 0.6, stagger: m.fall.linesStagger * 5 })
        tl.to({}, { duration: 1 })
      })
    },
    { scope: root },
  )

  return (
    <section ref={root} id="service" tabIndex={-1} aria-labelledby="services-title" className="relative bg-ink outline-none">
      <div className="px-[3%] pt-[18vh] pb-[16vh]">
        <p className="type-meta text-bone/70 uppercase">{servicesSection.eyebrow}</p>
        <p data-services-intro className="type-lead mt-6 max-w-[40ch] text-bone uppercase min-[1440px]:text-ember">
          {servicesSection.intro}
        </p>
      </div>

      <div data-services-stage className="relative px-[3%] pb-[12vh] motion-safe:h-svh motion-safe:overflow-hidden motion-safe:p-0">
        <svg
          aria-hidden
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
          className="pointer-events-none absolute inset-0 hidden size-full text-bone/15 motion-safe:block"
        >
          {GRID.map((d) => (
            <path
              key={d}
              data-grid-line
              d={d}
              pathLength={1}
              strokeDasharray={1}
              fill="none"
              stroke="currentColor"
              strokeWidth={1}
              vectorEffect="non-scaling-stroke"
            />
          ))}
        </svg>

        <h2
          id="services-title"
          data-services-heading
          aria-label={servicesSection.heading.join(' ')}
          className="type-section type-caps text-bone motion-safe:absolute motion-safe:inset-x-0 motion-safe:top-1/2 motion-safe:-translate-y-1/2 motion-safe:text-center"
        >
          {servicesSection.heading.map((line) => (
            <span key={line} data-line aria-hidden className="block">
              {line}
            </span>
          ))}
        </h2>

        <ol className="mt-[10vh] flex flex-col gap-[8vh] motion-safe:mt-0 motion-safe:block">
          {services.map((service, i) => (
            <li
              key={service.id}
              data-service
              className="flex flex-col gap-6 motion-safe:absolute motion-safe:inset-0 motion-safe:justify-center motion-safe:px-[3%]"
            >
              <p data-point className="type-meta text-bone/70">
                {String(i + 1).padStart(2, '0')} / {String(services.length).padStart(2, '0')}
              </p>
              <h3 data-service-label aria-label={service.label} className="type-section type-caps text-ember">
                <span aria-hidden>{service.label}</span>
              </h3>
              <div className="flex flex-col gap-4 min-[801px]:ml-auto min-[801px]:w-[40%]">
                <p data-point className="type-subheading text-bone">
                  {service.title.join(' ')}
                </p>
                <p data-point className="type-body text-bone">
                  {service.description}
                </p>
                {service.stack.length > 0 && (
                  <ul className="type-meta flex flex-wrap gap-2 text-bone uppercase">
                    {service.stack.map((item) => (
                      <li key={item} data-point className="rounded-full border border-bone/30 px-3 py-1">
                        {item}
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </li>
          ))}
        </ol>

        <div
          data-fall
          className="mt-[12vh] flex flex-col justify-center gap-8 bg-blood px-[3%] py-[12vh] text-bone motion-safe:absolute motion-safe:inset-0 motion-safe:mt-0"
        >
          <h3 data-fall-line className="type-hero">
            <span className="type-editorial">{experienceSection.howIWork.label}</span>
          </h3>
          <p data-fall-line className="type-lead max-w-[44ch]">
            {experienceSection.howIWork.body}
          </p>
          <ol data-fall-line className="type-subheading type-caps flex flex-wrap gap-x-6">
            {experienceSection.howIWork.flow.map((step) => (
              <li key={step}>{step}</li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  )
}
