import { useEffect, useRef, useState } from 'react'

import { chrome, navigation, profile } from '@/data/profile'
import { useLenis } from '@/hooks/use-lenis'
import { gsap, mediaConditions, ScrollTrigger, SplitText, useGSAP } from '@/lib/gsap'
import { anchorScroll, chromeMotion, heroMotion } from '@/lib/motion-tokens'
import { cn } from '@/lib/utils'

interface SiteHeaderProps {
  delay?: number
}

const MENU_BARS = 4

/**
 * Persistent header (REFERENCE_ANALYSIS.md "Persistent chrome" and §2): the
 * VB mark top left, two text lists top right whose characters roll in on load,
 * hide while scrolling down and return on scroll up or after 3 s idle. At
 * <=800px the lists give way to a two-line button that opens a full-screen
 * menu drawn by blood-red bars.
 */
export function SiteHeader({ delay = heroMotion.delay }: SiteHeaderProps) {
  const root = useRef<HTMLElement>(null)
  const menuTl = useRef<gsap.core.Timeline | null>(null)
  const [open, setOpen] = useState(false)
  const lenis = useLenis()

  useGSAP(
    () => {
      const mm = gsap.matchMedia()
      mm.add(mediaConditions.motion, () => {
        gsap.fromTo('[data-logo], [data-menu-button]', { opacity: 0 }, { opacity: 1, delay })

        const split = SplitText.create('[data-nav-link]', { type: 'chars', mask: 'chars', aria: 'auto' })
        const { navIn, navToggle, navIdleShow } = chromeMotion
        gsap.fromTo(
          split.chars,
          { yPercent: 100, opacity: 0 },
          { yPercent: 0, opacity: 1, duration: navIn.duration, stagger: navIn.stagger, ease: navIn.ease, delay },
        )

        const show = () => gsap.to(split.chars, { yPercent: 0, ...navToggle, overwrite: true })
        const hide = () => gsap.to(split.chars, { yPercent: 100, ...navToggle, overwrite: true })
        let idle: ReturnType<typeof setTimeout> | undefined
        const trigger = ScrollTrigger.create({
          start: 0,
          end: 'max',
          onUpdate: (self) => {
            clearTimeout(idle)
            if (self.direction === 1) hide()
            else show()
            idle = setTimeout(show, navIdleShow * 1000)
          },
        })
        // Keyboard users must never land on a hidden link.
        const nav = root.current?.querySelector('[data-desktop-nav]')
        nav?.addEventListener('focusin', show)
        return () => {
          clearTimeout(idle)
          trigger.kill()
          nav?.removeEventListener('focusin', show)
        }
      })

      // The menu timeline exists at every motion setting; under reduced motion it is near-instant.
      const reduce = window.matchMedia(mediaConditions.reduce).matches
      const t = reduce ? 0.01 : 1
      const { bars, lines, links } = chromeMotion.menu
      menuTl.current = gsap
        .timeline({
          paused: true,
          onReverseComplete: () => gsap.set('[data-menu]', { visibility: 'hidden' }),
        })
        .fromTo(
          '[data-menu-bar]',
          { scaleX: 0, transformOrigin: 'right center' },
          { scaleX: 1, duration: bars.duration * t, stagger: bars.stagger * t, ease: bars.ease },
        )
        .to('[data-menu-line="1"]', { y: 0, rotation: 45, duration: lines.duration * t, ease: lines.ease })
        .to('[data-menu-line="2"]', { y: 0, rotation: -45, duration: lines.duration * t, ease: lines.ease }, '<')
        .fromTo(
          '[data-menu-link]',
          { yPercent: 100, opacity: 0, filter: `blur(${links.blur}px)` },
          { yPercent: 0, opacity: 1, filter: 'blur(0px)', duration: links.duration * t, stagger: links.stagger * t, ease: links.ease },
          '<',
        )
    },
    { scope: root, dependencies: [delay] },
  )

  // Plays or reverses the timeline built inside useGSAP; the only new tween is a
  // zero-length set on this component's own bars, so no context is needed.
  const toggleMenu = (next: boolean) => {
    const tl = menuTl.current
    if (!tl) return
    setOpen(next)
    if (next) {
      lenis?.stop()
      // Visible straight away so focus can move in before the first frame renders.
      gsap.set(root.current?.querySelector('[data-menu]') ?? [], { visibility: 'visible' })
      tl.timeScale(1).play()
    } else {
      lenis?.start()
      // The reference closes faster than it opens and wipes the bars out to the left.
      gsap.set(root.current?.querySelectorAll('[data-menu-bar]') ?? [], { transformOrigin: 'left center' })
      tl.timeScale(1.4).reverse()
    }
  }

  // Focus moves in once the menu is no longer inert, and back to the button on close.
  const wasOpen = useRef(false)
  useEffect(() => {
    const el = root.current
    if (!el) return
    if (open) {
      el.querySelector<HTMLElement>('[data-menu-link]')?.focus({ preventScroll: true })
      const onKey = (e: KeyboardEvent) => {
        if (e.key === 'Escape') toggleMenu(false)
      }
      document.addEventListener('keydown', onKey)
      wasOpen.current = true
      return () => document.removeEventListener('keydown', onKey)
    }
    const menu = el.querySelector('[data-menu]')
    const active = document.activeElement
    if (wasOpen.current && (active === document.body || menu?.contains(active))) {
      el.querySelector<HTMLElement>('[data-menu-button]')?.focus({ preventScroll: true })
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps -- toggleMenu only reads refs
  }, [open])

  const goTo = (event: React.MouseEvent<HTMLAnchorElement>, id: string) => {
    const target = document.getElementById(id)
    if (!target) return
    event.preventDefault()
    if (open) toggleMenu(false)
    const mobile = window.matchMedia(mediaConditions.mobile).matches
    if (lenis) {
      lenis.scrollTo(target, {
        duration: mobile ? anchorScroll.durationMobile : anchorScroll.duration,
        easing: anchorScroll.easing,
      })
    } else {
      target.scrollIntoView()
    }
    target.focus({ preventScroll: true })
  }

  return (
    <header ref={root} className="pointer-events-none fixed inset-x-0 top-0 z-[2000]">
      <a
        data-logo
        href="#top"
        onClick={(e) => goTo(e, 'top')}
        className="type-subheading pointer-events-auto fixed top-[3%] left-[2%] z-[2200] text-bone [--type-tracking:-0.06em] [--type-weight:600]"
      >
        <span aria-hidden>{profile.initials}</span>
        <span className="sr-only">{profile.name}, back to top</span>
      </a>

      <nav
        data-desktop-nav
        aria-label="Primary"
        className="pointer-events-auto fixed top-[2%] right-0 flex w-1/3 gap-[12%] max-[800px]:hidden"
      >
        <ul className="flex flex-col gap-1">
          {navigation.map((item) => (
            <li key={item.id}>
              <a
                data-nav-link
                href={`#${item.id}`}
                onClick={(e) => goTo(e, item.id)}
                className="type-small font-light text-bone uppercase transition-colors duration-300 hover:text-ember focus-visible:text-ember"
              >
                {item.label}
              </a>
            </li>
          ))}
        </ul>
        <ul className="flex flex-col gap-1">
          {chrome.links.map((link) => (
            <li key={link.label}>
              <a
                data-nav-link
                href={link.href}
                target="_blank"
                rel="noreferrer"
                className="type-small font-light text-bone uppercase transition-colors duration-300 hover:text-ember focus-visible:text-ember"
              >
                {link.label}
              </a>
            </li>
          ))}
        </ul>
      </nav>

      <button
        data-menu-button
        type="button"
        aria-expanded={open}
        aria-controls="site-menu"
        aria-label={open ? chrome.menu.close : chrome.menu.open}
        onClick={() => toggleMenu(!open)}
        className="pointer-events-auto fixed top-[3%] right-[6%] z-[2200] hidden size-14 items-center justify-center max-[800px]:flex"
      >
        <span data-menu-line="1" className="absolute h-0.5 w-10 -translate-y-2 bg-bone" />
        <span data-menu-line="2" className="absolute h-0.5 w-10 translate-y-2 bg-bone" />
      </button>

      <div
        id="site-menu"
        data-menu
        role="dialog"
        aria-modal="true"
        aria-label="Menu"
        inert={!open}
        className={cn('invisible fixed inset-0 z-[2100] flex flex-col', open ? 'pointer-events-auto' : 'pointer-events-none')}
      >
        {Array.from({ length: MENU_BARS }, (_, i) => (
          <div key={i} data-menu-bar aria-hidden className="w-full flex-1 origin-right scale-x-0 bg-blood" />
        ))}
        <nav aria-label="Menu" className="absolute top-[20%] left-[5%] z-10">
          <ul className="flex flex-col gap-2">
            {navigation.map((item) => (
              <li key={item.id} className="overflow-hidden">
                <a
                  data-menu-link
                  href={`#${item.id}`}
                  onClick={(e) => goTo(e, item.id)}
                  className="type-section type-caps block text-bone"
                >
                  {item.label}
                </a>
              </li>
            ))}
          </ul>
          <ul className="mt-10 flex flex-col gap-2">
            {chrome.links.map((link) => (
              <li key={link.label} className="overflow-hidden">
                <a data-menu-link href={link.href} target="_blank" rel="noreferrer" className="type-small block text-bone uppercase">
                  {link.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </header>
  )
}
