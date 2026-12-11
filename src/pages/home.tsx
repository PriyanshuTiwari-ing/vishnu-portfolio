import { ConnectPill } from '@/components/layout/connect-pill'
import { LedgerBar } from '@/components/layout/ledger-bar'
import { SiteHeader } from '@/components/layout/site-header'
import { Hero } from '@/components/sections/hero/hero'
import { chrome } from '@/data/profile'

/** The home page, built section by section in the reference's order. */
export default function Home() {
  return (
    <>
      <a
        href="#main"
        className="type-small fixed top-2 left-2 z-[3000] -translate-y-[200%] bg-bone px-3 py-2 text-ink focus:translate-y-0"
      >
        {chrome.skipLink}
      </a>
      <SiteHeader />
      <main id="main" tabIndex={-1} className="bg-ink text-bone outline-none">
        <Hero />
      </main>
      <LedgerBar />
      <ConnectPill />
    </>
  )
}
