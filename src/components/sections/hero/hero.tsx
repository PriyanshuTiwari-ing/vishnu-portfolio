import { useRef } from 'react'

import { boostMarquee, createMarqueeLoop } from '@/components/animations/marquee-loop'
import { hero, profile } from '@/data/profile'
import { gsap, mediaConditions, Observer, SplitText, useGSAP } from '@/lib/gsap'
import { heroMotion } from '@/lib/motion-tokens'

/** Copies of the marquee line in the rail: enough to cover two viewports. */
const MARQUEE_COPIES = 3

interface HeroProps {
  /** Seconds before the entrance plays (longer after the intro loader). */
  delay?: number
}

/**
 * Hero (REFERENCE_ANALYSIS.md §4): portrait over a red 250° gradient, a
 * viewport-tall marquee of Vishnu's name passing across it, a short intro at
 * top left and three facts at bottom right.
 */
export function Hero({ delay = heroMotion.delay }: HeroProps) {
  const root = useRef<HTMLElement>(null)

  useGSAP(
    () => {
      const mm = gsap.matchMedia()

      mm.add(mediaConditions.motion, () => {
        const el = root.current
        if (!el) return
        const rail = el.querySelector<HTMLElement>('[data-hero-rail]')
        const firstItem = rail?.querySelector<HTMLElement>('[data-hero-item]')
        if (!rail || !firstItem) return

        // After the intro the face starts half a second after the rest, as on the reference.
        const late = delay >= heroMotion.delayAfterIntro ? heroMotion.delayAfterIntroLate : delay

        gsap.fromTo('[data-hero-bg]', { opacity: 0 }, { opacity: 1, duration: heroMotion.background.duration, delay })

        const { from } = heroMotion.face
        gsap.fromTo(
          '[data-hero-face]',
          { yPercent: from.yPercent, scale: from.scale, filter: `brightness(${from.brightness})` },
          { yPercent: 0, scale: 1, filter: 'brightness(1)', duration: heroMotion.face.duration, delay: late },
        )

        gsap.fromTo('[data-hero-item]', { yPercent: 100 }, { yPercent: 0, duration: heroMotion.marqueeIn.duration, delay })

        const reveal = (selector: string, opts: { duration: number; stagger: number; ease: string; blur: number }) => {
          const split = SplitText.create(selector, { type: 'lines', mask: 'lines', aria: 'auto' })
          gsap.fromTo(
            split.lines,
            { yPercent: 100, opacity: 0, filter: `blur(${opts.blur}px)` },
            { yPercent: 0, opacity: 1, filter: 'blur(0px)', duration: opts.duration, stagger: opts.stagger, ease: opts.ease, delay },
          )
        }
        reveal('[data-hero-intro]', heroMotion.introLines)
        reveal('[data-hero-facts] li', heroMotion.factLines)

        const loop = createMarqueeLoop(rail, firstItem)
        const observer = Observer.create({
          type: 'wheel,touch,scroll',
          onChangeY: (self) => boostMarquee(loop, self.deltaY < 0 ? -1 : 1),
        })

        return () => observer.kill()
      })
    },
    { scope: root, dependencies: [delay] },
  )

  return (
    <section ref={root} id="top" aria-label={profile.name} className="relative h-svh w-full overflow-hidden bg-ink">
      <div
        data-hero-bg
        aria-hidden
        className="absolute inset-0 bg-[linear-gradient(250deg,var(--color-ember)_0%,var(--color-ink)_100%)]"
      />

      <div className="absolute inset-0 z-[2] flex items-end justify-center max-[800px]:bottom-[10%] min-[801px]:justify-end">
        <img
          data-hero-face
          src={profile.portrait.src}
          alt={profile.portrait.alt}
          width={880}
          height={800}
          fetchPriority="high"
          className="h-[85%] w-auto max-w-none object-contain object-bottom will-change-transform min-[801px]:mr-[12vw] min-[801px]:h-[110%]"
        />
      </div>

      {/* The marquee repeats the name for decoration; the heading below carries it for assistive tech. */}
      <div aria-hidden className="pointer-events-none absolute inset-0 z-[11] flex items-center overflow-hidden">
        <div data-hero-rail className="flex will-change-transform">
          {Array.from({ length: MARQUEE_COPIES }, (_, i) => (
            <span key={i} className="block overflow-hidden" style={{ marginRight: heroMotion.marquee.gap }}>
              <span
                data-hero-item
                className="type-marquee block whitespace-nowrap text-bone"
              >
                {hero.marquee}
              </span>
            </span>
          ))}
        </div>
      </div>

      <div
        aria-hidden
        className="absolute bottom-0 z-10 h-[60vh] w-full bg-[linear-gradient(to_bottom,transparent,rgb(0_0_0/0.7)_45%,var(--color-ink)_90%)] max-[800px]:h-[55vh]"
      />

      <h1 className="sr-only">
        {profile.name}, {profile.role}
      </h1>

      <p
        data-hero-intro
        className="type-small absolute top-[21%] left-[3%] z-[15] max-w-[35ch] font-light text-bone max-[800px]:top-[64%] max-[800px]:left-[5%] max-[800px]:max-w-[30ch]"
      >
        {hero.intro}
      </p>

      <ul
        data-hero-facts
        className="type-small absolute top-[70%] right-[3%] z-[15] flex flex-col items-end text-right font-light text-bone uppercase max-[800px]:top-auto max-[800px]:right-[5%] max-[800px]:bottom-[18%]"
      >
        {hero.facts.map((fact) => (
          <li key={fact}>{fact}</li>
        ))}
      </ul>
    </section>
  )
}
