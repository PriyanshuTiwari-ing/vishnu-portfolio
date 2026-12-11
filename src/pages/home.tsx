import { useEffect, useState } from 'react'

import { ConnectPill } from '@/components/layout/connect-pill'
import { LedgerBar } from '@/components/layout/ledger-bar'
import { SiteFooter } from '@/components/layout/site-footer'
import { SiteHeader } from '@/components/layout/site-header'
import { About } from '@/components/sections/about/about'
import { ContactCta } from '@/components/sections/contact/contact-cta'
import { ContactDialog } from '@/components/sections/contact/contact-dialog'
import { Experience } from '@/components/sections/experience/experience'
import { Hero } from '@/components/sections/hero/hero'
import { IntroLoader } from '@/components/sections/intro/intro-loader'
import { Services } from '@/components/sections/services/services'
import { Work } from '@/components/sections/work/work'
import { chrome } from '@/data/profile'
import { useLenis } from '@/hooks/use-lenis'
import { ScrollTrigger } from '@/lib/gsap'
import { heroMotion, introMotion } from '@/lib/motion-tokens'

/**
 * The intro plays on the first visit of a session only, as on the reference
 * (REFERENCE_ANALYSIS.md §1 "First visit vs return"): not after a reload,
 * not once it has played, and never under reduced motion.
 */
function shouldPlayIntro() {
  if (typeof window === 'undefined') return false
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return false
  if (sessionStorage.getItem(introMotion.storageKey)) return false
  const nav = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming | undefined
  return nav?.type !== 'reload'
}

/** The home page, built section by section in the reference's order. */
export default function Home() {
  const [intro] = useState(shouldPlayIntro)
  const [introDone, setIntroDone] = useState(!intro)
  const [contactOpen, setContactOpen] = useState(false)
  const lenis = useLenis()
  const delay = intro ? introMotion.heroDelay : heroMotion.delay

  // Hold the page at the top while the intro plays.
  useEffect(() => {
    if (introDone) return
    window.scrollTo(0, 0)
    lenis?.stop()
    return () => lenis?.start()
  }, [introDone, lenis])

  // Fonts and lazy images change section heights: re-measure the scroll scenes.
  useEffect(() => {
    let cancelled = false
    document.fonts.ready.then(() => !cancelled && ScrollTrigger.refresh())
    const onLoad = () => ScrollTrigger.refresh()
    window.addEventListener('load', onLoad)
    return () => {
      cancelled = true
      window.removeEventListener('load', onLoad)
    }
  }, [])

  const openContact = () => setContactOpen(true)

  return (
    <>
      <a
        href="#main"
        className="type-small fixed top-2 left-2 z-[3000] -translate-y-[200%] bg-bone px-3 py-2 text-ink focus:translate-y-0"
      >
        {chrome.skipLink}
      </a>
      <SiteHeader delay={delay} />
      <main id="main" tabIndex={-1} className="bg-ink text-bone outline-none">
        <Hero delay={delay} />
        <About />
        <Services />
        <Work />
        <Experience />
        <ContactCta onOpen={openContact} />
      </main>
      <SiteFooter onContact={openContact} />
      <LedgerBar delay={delay} />
      <ConnectPill delay={delay} onOpen={openContact} />
      <ContactDialog open={contactOpen} onClose={() => setContactOpen(false)} />
      {!introDone && <IntroLoader onDone={() => setIntroDone(true)} />}
    </>
  )
}
