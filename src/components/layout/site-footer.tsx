import { useRef } from 'react'

import { chrome, contact, navigation, profile } from '@/data/profile'
import { gsap, mediaConditions, ScrollTrigger, useGSAP } from '@/lib/gsap'
import { footerMotion } from '@/lib/motion-tokens'

interface SiteFooterProps {
  onContact: () => void
}

/**
 * Footer (REFERENCE_ANALYSIS.md §12): a red gradient with Vishnu's name as a
 * slow editorial marquee (out 50 s, back 40 s, looping) and a monogram that
 * turns on its Y axis while the footer is in view, faster on hover, in the
 * place of the reference's 3D emblem. Navigation and contact links are always
 * visible here. The reference's sound on enter is not ported.
 */
export function SiteFooter({ onContact }: SiteFooterProps) {
  const root = useRef<HTMLElement>(null)

  useGSAP(
    () => {
      const mm = gsap.matchMedia()
      mm.add(mediaConditions.motion, () => {
        const { marqueeOut, marqueeBack, logoTurn, logoHoverScale } = footerMotion
        const marquee = gsap
          .timeline({ repeat: -1, paused: true })
          .to('[data-footer-rail]', { xPercent: -50, duration: marqueeOut, ease: 'none' })
          .to('[data-footer-rail]', { xPercent: 0, duration: marqueeBack, ease: 'none' })
        const logo = gsap.to('[data-footer-logo]', {
          rotationY: '+=360',
          duration: logoTurn,
          ease: 'none',
          repeat: -1,
          paused: true,
        })
        ScrollTrigger.create({
          trigger: root.current,
          start: 'top bottom',
          end: 'bottom top',
          onToggle: ({ isActive }) => {
            marquee.paused(!isActive)
            logo.paused(!isActive)
          },
        })
        const card = root.current?.querySelector('[data-footer-logo]')
        const fast = () => logo.timeScale(logoHoverScale)
        const slow = () => logo.timeScale(1)
        card?.addEventListener('pointerenter', fast)
        card?.addEventListener('pointerleave', slow)
        return () => {
          card?.removeEventListener('pointerenter', fast)
          card?.removeEventListener('pointerleave', slow)
        }
      })
    },
    { scope: root },
  )

  const link = 'type-small text-bone underline-offset-4 hover:underline focus-visible:underline'
  const copy = `${profile.name} — `

  return (
    <footer
      ref={root}
      id="footer"
      className="relative flex min-h-svh flex-col justify-between overflow-hidden bg-[linear-gradient(to_bottom,var(--color-ink)_0%,var(--color-blood)_70%,var(--color-ember)_100%)] px-[3%] pt-[12vh] pb-8 text-bone"
    >
      <div aria-hidden className="pointer-events-none absolute inset-x-0 top-[46%] overflow-hidden max-[800px]:top-[56%]">
        <div data-footer-rail className="flex w-max">
          {[0, 1, 2, 3].map((i) => (
            <span key={i} className="type-marquee pr-[0.3em] whitespace-nowrap text-ember/70 normal-case">
              <span className="type-editorial">{copy}</span>
            </span>
          ))}
        </div>
      </div>

      <div className="relative z-10 grid gap-10 min-[801px]:grid-cols-3">
        <nav aria-label="Footer">
          <ul className="flex flex-col gap-1">
            {navigation.map((item) => (
              <li key={item.id}>
                <a href={`#${item.id}`} className="type-subheading type-caps text-bone hover:text-ember focus-visible:text-ember">
                  {item.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
        <div className="flex items-start justify-center [perspective:800px]">
          <span
            data-footer-logo
            aria-hidden
            className="type-hero grid aspect-square w-[min(40vw,14rem)] place-items-center rounded-full border border-bone/40 font-semibold text-bone [transform-style:preserve-3d]"
          >
            {profile.initials}
          </span>
        </div>
        <ul className="flex flex-col gap-2 min-[801px]:items-end">
          {chrome.links.map((item) => (
            <li key={item.label}>
              <a href={item.href} className={link} {...(item.href.startsWith('http') ? { target: '_blank', rel: 'noreferrer' } : { download: '' })}>
                {item.label}
              </a>
            </li>
          ))}
          <li>
            <a href={`mailto:${profile.email}`} className={link}>
              {profile.email}
            </a>
          </li>
          <li>
            <a href={profile.phoneHref} className={link}>
              {profile.phone}
            </a>
          </li>
        </ul>
      </div>

      <div className="relative z-10 mt-[20vh] flex flex-wrap items-end justify-between gap-6">
        <div>
          <p className="type-section type-caps">{profile.name}</p>
          <p className="type-small mt-2">
            {profile.role} · {profile.location}
          </p>
        </div>
        <button
          type="button"
          onClick={onContact}
          aria-haspopup="dialog"
          className="type-lead text-bone underline-offset-8 hover:underline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-bone"
        >
          <span className="type-editorial">{contact.footerNote}</span>
        </button>
      </div>
    </footer>
  )
}
