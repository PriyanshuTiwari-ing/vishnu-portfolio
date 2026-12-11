import { useRef, useState } from 'react'

import { navigation } from '@/data/profile'
import { projectLabels, projects } from '@/data/projects'
import { gsap, mediaConditions, ScrollTrigger, SplitText, useGSAP } from '@/lib/gsap'
import { workMotion } from '@/lib/motion-tokens'

import { CaseStudy } from './case-study'

const RING = 2 * Math.PI * workMotion.ringRadius

function stateFor(offset: number) {
  const s = workMotion.cardStates
  if (offset === 0) return s.current
  if (offset === -1) return s.previous
  if (offset <= -2) return s.gone
  if (offset === 1) return s.next
  return s.later
}

/**
 * Work (REFERENCE_ANALYSIS.md §7): the section pins for one screen per
 * project while a stack of cards steps through. The current card sits in the
 * middle, the previous one shrinks away above and the next waits small below.
 * A blurred copy of the current image fills the background, the title and
 * description rebuild word by word on each step, and a ring around the
 * counter fills within the step. On desktop a VIEW label follows the pointer
 * over the cards. A card opens its case study.
 *
 * Under reduced motion nothing pins: the cards are a plain list with their
 * titles and descriptions.
 */
export function Work() {
  const root = useRef<HTMLElement>(null)
  const [openIndex, setOpenIndex] = useState<number | null>(null)
  // The last opened project stays rendered while the panel wipes closed.
  const [lastIndex, setLastIndex] = useState(0)
  const label = navigation.find((n) => n.id === 'work')?.label

  useGSAP(
    () => {
      const mm = gsap.matchMedia()
      mm.add({ motion: mediaConditions.motion, desktop: mediaConditions.desktop }, (context) => {
        const { motion, desktop } = context.conditions as { motion: boolean; desktop: boolean }
        if (!motion) return

        const stage = root.current?.querySelector<HTMLElement>('[data-work-stage]')
        if (!stage) return
        const cards = gsap.utils.toArray<HTMLElement>('[data-work-card]', stage)
        const title = stage.querySelector<HTMLElement>('[data-work-title]')
        const desc = stage.querySelector<HTMLElement>('[data-work-desc]')
        const count = stage.querySelector<HTMLElement>('[data-work-count]')
        const ring = stage.querySelector<SVGCircleElement>('[data-work-ring]')
        const bg = stage.querySelector<HTMLElement>('[data-work-bg]')
        const bgImg = stage.querySelector<HTMLImageElement>('[data-work-bg-img]')
        const n = projects.length

        const place = (current: number, duration: number) => {
          const h = stage.clientHeight
          cards.forEach((card, i) => {
            const s = stateFor(i - current)
            gsap.to(card, {
              y: (s.top / 100) * h,
              scale: s.scale,
              opacity: s.opacity,
              zIndex: n - i,
              pointerEvents: i === current ? 'auto' : 'none',
              duration,
              ease: workMotion.cardTo.ease,
              overwrite: true,
            })
          })
        }

        // SplitText restores an element's previous split when it splits it
        // again, so revert ours before writing the next project's copy.
        let splits: SplitText[] = []
        const writeCopy = (index: number, animate: boolean) => {
          const p = projects[index]
          if (!title || !desc || !count) return
          splits.forEach((s) => s.revert())
          splits = []
          title.textContent = p.title
          desc.textContent = p.description
          count.textContent = String(index + 1).padStart(2, '0')
          if (!animate) return
          const t = workMotion.title
          const d = workMotion.desc
          splits = [SplitText.create(title, { type: 'words', aria: 'none' }), SplitText.create(desc, { type: 'words', aria: 'none' })]
          const [tw, dw] = splits.map((s) => s.words)
          gsap
            .timeline()
            .from(tw, { y: t.y, opacity: 0, stagger: t.stagger, duration: t.duration, ease: t.ease })
            .from(dw, { y: t.y, opacity: 0, stagger: d.stagger, duration: d.duration, ease: t.ease }, `-=${d.overlap}`)
        }

        const swapBg = (index: number) => {
          const src = projects[index].card?.src
          if (!bgImg || !src) return
          gsap.to(bgImg, {
            opacity: 0,
            duration: workMotion.bg.out,
            overwrite: true,
            onComplete: () => {
              bgImg.src = src
              gsap.to(bgImg, { opacity: 1, duration: workMotion.bg.in })
            },
          })
        }

        let current = 0
        place(0, 0)
        writeCopy(0, false)
        if (bgImg && projects[0].card) bgImg.src = projects[0].card.src
        gsap.set(bg, { autoAlpha: 0 })

        const proxy = { p: 0 }
        gsap.to(proxy, {
          p: 1,
          ease: 'none',
          scrollTrigger: {
            trigger: stage,
            pin: true,
            start: 'top top',
            end: `+=${n * 100}%`,
            scrub: workMotion.scrub,
            onToggle: ({ isActive }) => gsap.to(bg, { autoAlpha: isActive ? 1 : 0, duration: workMotion.bg.toggle }),
          },
          onUpdate: () => {
            const e = Math.min(proxy.p * n, n - 1)
            const step = Math.floor(e)
            if (ring) ring.style.strokeDashoffset = String(RING * (1 - (proxy.p >= 1 ? 1 : e - step)))
            if (step !== current) {
              current = step
              place(step, workMotion.cardTo.duration)
              writeCopy(step, true)
              swapBg(step)
            }
          },
        })

        const onResize = () => place(current, 0)
        ScrollTrigger.addEventListener('refresh', onResize)

        // VIEW label: desktop with a fine pointer only.
        const view = stage.querySelector<HTMLElement>('[data-work-view]')
        const fine = window.matchMedia('(pointer: fine)').matches
        if (!desktop || !fine || !view) return () => ScrollTrigger.removeEventListener('refresh', onResize)
        const x = gsap.quickTo(view, 'x', { duration: workMotion.view.in, ease: workMotion.view.ease })
        const y = gsap.quickTo(view, 'y', { duration: workMotion.view.in, ease: workMotion.view.ease })
        const move = (event: PointerEvent) => {
          const r = stage.getBoundingClientRect()
          x(event.clientX - r.left)
          y(event.clientY - r.top)
        }
        const show = () => gsap.to(view, { autoAlpha: 1, scale: 1, duration: workMotion.view.in, ease: workMotion.view.ease })
        const hide = () => gsap.to(view, { autoAlpha: 0, scale: 0.6, duration: workMotion.view.out, ease: workMotion.view.ease })
        gsap.set(view, { autoAlpha: 0, scale: 0.6 })
        cards.forEach((card) => {
          card.addEventListener('pointerenter', show)
          card.addEventListener('pointerleave', hide)
        })
        stage.addEventListener('pointermove', move)
        return () => {
          ScrollTrigger.removeEventListener('refresh', onResize)
          stage.removeEventListener('pointermove', move)
          cards.forEach((card) => {
            card.removeEventListener('pointerenter', show)
            card.removeEventListener('pointerleave', hide)
          })
        }
      })
    },
    { scope: root },
  )

  const open = openIndex !== null
  const project = projects[openIndex ?? lastIndex] ?? null

  return (
    <section ref={root} id="work" tabIndex={-1} aria-labelledby="work-title" className="relative bg-ink outline-none">
      <h2 id="work-title" className="sr-only">
        {label}
      </h2>
      <div
        data-work-stage
        className="relative px-[5vw] py-[12vh] motion-safe:h-svh motion-safe:overflow-hidden motion-safe:p-0"
      >
        <div data-work-bg aria-hidden className="pointer-events-none absolute inset-0 hidden overflow-hidden motion-safe:block">
          <img data-work-bg-img alt="" className="size-full scale-110 object-cover opacity-50 blur-2xl" />
          <div className="absolute inset-0 bg-ink/55" />
        </div>

        <div
          aria-hidden
          className="pointer-events-none absolute inset-x-[5vw] bottom-[6vh] z-20 hidden flex-col gap-3 motion-safe:flex min-[801px]:inset-x-[3vw] min-[801px]:top-1/2 min-[801px]:bottom-auto min-[801px]:-translate-y-1/2 min-[801px]:flex-row min-[801px]:justify-between"
        >
          <p data-work-title className="type-subheading type-caps max-w-[22vw] text-bone max-[800px]:max-w-none" />
          <p data-work-desc className="type-small max-w-[22vw] tracking-[0.1em] text-bone uppercase max-[800px]:max-w-none" />
        </div>

        <ol className="flex flex-col gap-[10vh] motion-safe:block">
          {projects.map((p, i) => (
            <li
              key={p.slug}
              data-work-card
              className="motion-safe:absolute motion-safe:top-0 motion-safe:left-[5vw] motion-safe:h-[50svh] motion-safe:w-[90vw] motion-safe:origin-top min-[801px]:motion-safe:left-[28vw] min-[801px]:motion-safe:w-[45vw]"
            >
              <h3 id={`work-${p.slug}`} className="type-subheading type-caps mb-3 text-bone motion-safe:sr-only">
                {p.title}
              </h3>
              <p className="type-body mb-4 max-w-[56ch] text-bone motion-safe:sr-only">{p.description}</p>
              <button
                type="button"
                aria-labelledby={`work-${p.slug}`}
                aria-haspopup="dialog"
                onClick={() => {
                  setLastIndex(i)
                  setOpenIndex(i)
                }}
                className="block size-full overflow-hidden rounded-md bg-bone/5 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-bone"
              >
                {p.card && (
                  <img
                    src={p.card.src}
                    alt={p.card.alt}
                    width={1280}
                    height={720}
                    loading="lazy"
                    className="size-full object-cover object-top"
                  />
                )}
              </button>
            </li>
          ))}
        </ol>

        <div aria-hidden className="absolute right-[3vw] bottom-[3vh] z-20 hidden size-24 place-items-center motion-safe:grid max-[800px]:top-[8vh] max-[800px]:bottom-auto">
          <svg viewBox="0 0 80 80" className="absolute inset-0 size-full -rotate-90">
            <circle cx="40" cy="40" r={workMotion.ringRadius} fill="none" stroke="currentColor" strokeWidth="1" className="text-bone/20" />
            <circle
              data-work-ring
              cx="40"
              cy="40"
              r={workMotion.ringRadius}
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeDasharray={RING}
              strokeDashoffset={RING}
              className="text-ember"
            />
          </svg>
          <span data-work-count className="type-subheading font-editorial text-bone italic" />
        </div>

        <span
          data-work-view
          aria-hidden
          className="type-lead pointer-events-none absolute top-0 left-0 z-30 -mt-[35px] -ml-[40px] hidden h-[70px] w-[80px] place-items-center rounded-full bg-blood font-editorial text-bone italic min-[801px]:motion-safe:grid"
        >
          {projectLabels.view}
        </span>
      </div>

      <CaseStudy project={project} open={open} onClose={() => setOpenIndex(null)} />
    </section>
  )
}
