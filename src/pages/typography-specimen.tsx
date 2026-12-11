/**
 * TEMPORARY: typography specimen (`/typography`). It shows every family,
 * weight, size token and approved combination so the type system can be
 * checked at each viewport and compared with the reference before the
 * redesign uses it. Sample copy comes from `src/data`; the only literal text
 * is specimen labelling. Delete this page once the home page lands.
 *
 * Each size row prints the size the browser computed next to the size the
 * reference renders at the same viewport width (from the measurements in
 * REFERENCE_ANALYSIS.md, "Typography"), so screenshots carry the comparison.
 */
import { useEffect, useRef, useState } from 'react'

import { about, contact, profile } from '@/data/profile'
import { projects, workSection } from '@/data/projects'
import { experienceSection } from '@/data/experience'
import { services, servicesSection } from '@/data/services'
import { cn } from '@/lib/utils'

interface SizeToken {
  token: string
  utility: string
  role: string
  /** Reference size as a fraction of viewport width: above / at-or-below 800px. */
  refVw: [number, number]
  sample: string
}

const SIZE_TOKENS: SizeToken[] = [
  { token: '--text-hero', utility: 'type-hero', role: 'Hero / cinematic title', refVw: [13.333, 18.333], sample: profile.name },
  { token: '--text-section', utility: 'type-section', role: 'Section heading', refVw: [6.25, 12.5], sample: workSection.heading },
  { token: '--text-subheading', utility: 'type-subheading', role: 'Subheading', refVw: [4.167, 6.667], sample: experienceSection.heading[0] },
  { token: '--text-lead', utility: 'type-lead', role: 'Lead paragraph', refVw: [1.667, 4.167], sample: about.lead },
  { token: '--text-body', utility: 'type-body', role: 'Body copy', refVw: [1.25, 3.75], sample: about.paragraphs[0] },
  { token: '--text-small', utility: 'type-small', role: 'Small UI / nav', refVw: [0.917, 2.75], sample: profile.headline },
  { token: '--text-meta', utility: 'type-meta', role: 'Metadata / labels', refVw: [1, 2.5], sample: workSection.eyebrow },
]

const SANS_WEIGHTS = [200, 300, 400, 500, 600, 700] as const
const MONO_WEIGHTS = [300, 400, 500, 700] as const
const GLYPHS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ abcdefghijklmnopqrstuvwxyz 0123456789 & → / — ’'

/** Splits the last `count` words off a phrase, for an editorial accent. */
function splitTail(text: string, count: number): [string, string] {
  const words = text.split(' ')
  return [words.slice(0, -count).join(' '), words.slice(-count).join(' ')]
}

/** Viewport width, updated on resize, so the reference column can be recomputed. */
function useViewportWidth() {
  const [width, setWidth] = useState(() => window.innerWidth)
  useEffect(() => {
    const onResize = () => setWidth(window.innerWidth)
    window.addEventListener('resize', onResize)
    return () => window.removeEventListener('resize', onResize)
  }, [])
  return width
}

function SizeRow({ item, viewport }: { item: SizeToken; viewport: number }) {
  const sampleRef = useRef<HTMLParagraphElement>(null)
  const [computed, setComputed] = useState<{ size: number; lineHeight: string; tracking: string } | null>(null)

  // Fonts change line boxes but not font-size; re-read after they load too.
  useEffect(() => {
    const el = sampleRef.current
    if (!el) return
    const read = () => {
      const cs = getComputedStyle(el)
      setComputed({ size: parseFloat(cs.fontSize), lineHeight: cs.lineHeight, tracking: cs.letterSpacing })
    }
    read()
    void document.fonts.ready.then(read)
  }, [viewport])

  const ref = (viewport > 800 ? item.refVw[0] : item.refVw[1]) * (viewport / 100)
  const delta = computed ? ((computed.size - ref) / ref) * 100 : 0

  return (
    <li className="grid gap-4 border-t border-white/15 py-8 md:grid-cols-[14rem_1fr] md:gap-8">
      <dl className="type-meta grid grid-cols-[auto_1fr] content-start gap-x-3 gap-y-1 text-neutral-400">
        <dt className="sr-only">Role</dt>
        <dd className="col-span-2 text-neutral-100">{item.role}</dd>
        <dt>Class</dt>
        <dd className="normal-case">{item.utility}</dd>
        <dt>Ours</dt>
        <dd data-size={item.token}>{computed ? `${computed.size.toFixed(1)}px` : '…'}</dd>
        <dt>Ref</dt>
        <dd>{`${ref.toFixed(1)}px`}</dd>
        <dt>Δ</dt>
        <dd data-delta={item.token} className={Math.abs(delta) > 15 ? 'text-amber-400' : undefined}>
          {computed ? `${delta > 0 ? '+' : ''}${delta.toFixed(0)}%` : '…'}
        </dd>
        <dt>LH / LS</dt>
        <dd className="normal-case">{computed ? `${computed.lineHeight} / ${computed.tracking}` : '…'}</dd>
      </dl>
      <p ref={sampleRef} className={cn(item.utility, 'min-w-0 break-words text-neutral-50')}>
        {item.sample}
      </p>
    </li>
  )
}

function SectionTitle({ id, index, children }: { id: string; index: string; children: string }) {
  return (
    <h2 id={id} className="mb-10 flex items-baseline gap-4 border-b border-white/25 pb-4">
      <span className="type-meta text-neutral-500">{index}</span>
      <span className="type-subheading">{children}</span>
    </h2>
  )
}

export default function TypographySpecimen() {
  const viewport = useViewportWidth()
  const listed = projects.slice(0, 4)
  const service = services[1]

  return (
    <main id="main" className="min-h-dvh overflow-x-clip bg-black px-[4vw] pb-32 pt-12 text-neutral-100">
      <header className="mb-24 flex flex-wrap items-baseline justify-between gap-4">
        <h1 className="type-meta text-neutral-400">Typography specimen</h1>
        <p className="type-meta text-neutral-500" data-viewport>
          Viewport {viewport}px · {viewport > 800 ? 'desktop scale' : '≤800px scale'}
        </p>
      </header>

      {/* 01 Families */}
      <section aria-labelledby="families" className="mb-32">
        <SectionTitle id="families" index="01">Families</SectionTitle>
        <div className="grid gap-16">
          <article>
            <p className="type-meta mb-4 text-neutral-500">General Sans · display and body · variable 200–700 · ITF FFL</p>
            <p className="font-display text-[clamp(3rem,9vw,8rem)] font-semibold leading-[0.85] tracking-[-0.045em]">{profile.name}</p>
            <p className="type-body mt-6 text-neutral-300">{GLYPHS}</p>
          </article>
          <article>
            <p className="type-meta mb-4 text-neutral-500">Instrument Serif · editorial accent · 400 regular + italic · SIL OFL</p>
            <p className="font-editorial text-[clamp(3rem,9vw,8rem)] leading-[0.9] tracking-[-0.02em]">
              {profile.role} <em className="italic">{profile.role}</em>
            </p>
            <p className="mt-6 font-editorial text-[clamp(1.25rem,2vw,1.75rem)] text-neutral-300">{GLYPHS}</p>
            <p className="mt-2 font-editorial text-[clamp(1.25rem,2vw,1.75rem)] italic text-neutral-300">{GLYPHS}</p>
          </article>
          <article>
            <p className="type-meta mb-4 text-neutral-500">Geist Mono · metadata · variable 100–900 · SIL OFL</p>
            <p className="font-mono text-[clamp(1.5rem,4vw,3.5rem)] leading-none tracking-[-0.02em]">{profile.phone}</p>
            <p className="mt-6 font-mono text-[0.85rem] text-neutral-300">{GLYPHS}</p>
          </article>
        </div>
      </section>

      {/* 02 Weights */}
      <section aria-labelledby="weights-title" className="mb-32">
        <SectionTitle id="weights-title" index="02">Weights</SectionTitle>
        <ul className="grid gap-3">
          {SANS_WEIGHTS.map((w) => (
            <li key={w} className="grid grid-cols-[4rem_1fr] items-baseline gap-4">
              <span className="type-meta text-neutral-500">{w}</span>
              <span className="font-display text-[clamp(1.75rem,4vw,3.75rem)] leading-none tracking-[-0.03em]" style={{ fontWeight: w }}>
                {profile.role}
              </span>
            </li>
          ))}
        </ul>
        <ul className="mt-12 grid gap-2">
          {MONO_WEIGHTS.map((w) => (
            <li key={w} className="grid grid-cols-[4rem_1fr] items-baseline gap-4">
              <span className="type-meta text-neutral-500">{w}</span>
              <span className="font-mono text-[clamp(0.85rem,1.4vw,1.25rem)] uppercase" style={{ fontWeight: w }}>
                {workSection.eyebrow}
              </span>
            </li>
          ))}
        </ul>
      </section>

      {/* 03 Scale */}
      <section aria-labelledby="scale-title" className="mb-32">
        <SectionTitle id="scale-title" index="03">Scale</SectionTitle>
        <ul>
          {SIZE_TOKENS.map((item) => (
            <SizeRow key={item.token} item={item} viewport={viewport} />
          ))}
        </ul>
      </section>

      {/* 04 Combinations */}
      <section aria-labelledby="combos-title">
        <SectionTitle id="combos-title" index="04">Combinations</SectionTitle>

        <div className="grid gap-32">
          {/* Hero: name in display, role as the editorial accent, meta line. */}
          <article data-combo="hero">
            <p className="type-meta mb-6 text-neutral-400">
              {profile.location} · {profile.availability}
            </p>
            <p className="type-hero">
              {splitTail(profile.name, 1)[0]} <span className="type-editorial">{splitTail(profile.name, 1)[1]}</span>
            </p>
            <p className="type-small mt-8 max-w-[34ch] text-neutral-300">{profile.headline}</p>
          </article>

          {/* Section opener: eyebrow + heading with one accent phrase + lead. */}
          <article data-combo="section">
            <p className="type-meta mb-6 text-neutral-400">{servicesSection.eyebrow}</p>
            <p className="type-section">
              {servicesSection.heading[0]} <span className="type-editorial">{servicesSection.heading[1]}</span>
            </p>
            <p className="type-lead mt-8 max-w-[40ch] text-neutral-300">{servicesSection.intro}</p>
          </article>

          {/* Closing statement in capitals, as the reference's CTA title. */}
          <article data-combo="caps">
            <p className="type-meta mb-6 text-neutral-400">{contact.prompt.eyebrow}</p>
            <p className="type-section type-caps">
              {splitTail(contact.prompt.heading, 2)[0]} <span className="type-editorial">{splitTail(contact.prompt.heading, 2)[1]}</span>
            </p>
          </article>

          {/* Work list: mono index, display title, mono kind and stack. */}
          <article data-combo="work">
            <p className="type-meta mb-6 text-neutral-400">{workSection.eyebrow}</p>
            <ol>
              {listed.map((project, i) => (
                <li key={project.slug} className="grid grid-cols-[3rem_1fr] items-baseline gap-x-4 border-t border-white/15 py-5 md:grid-cols-[4rem_1fr_16rem]">
                  <span className="type-meta text-neutral-500">{String(i + 1).padStart(2, '0')}</span>
                  <span className="type-subheading">{project.title}</span>
                  <span className="type-meta col-start-2 mt-2 text-neutral-400 md:col-start-auto md:mt-0">{project.kind}</span>
                </li>
              ))}
            </ol>
          </article>

          {/* Service card: label, two-line title, body, stack as meta. */}
          <article data-combo="service" className="max-w-xl">
            <p className="type-meta mb-4 text-neutral-400">
              {String(2).padStart(2, '0')} / {service.label}
            </p>
            <p className="type-subheading">
              {service.title[0]} <span className="type-editorial">{service.title[1]}</span>
            </p>
            <p className="type-body mt-5 text-neutral-300">{service.description}</p>
            <p className="type-meta mt-5 text-neutral-500">{service.stack.join(' · ')}</p>
          </article>

          {/* Stats: large display numerals with mono labels. */}
          <article data-combo="stats">
            <dl className="grid grid-cols-3 gap-6">
              {about.stats.map((stat) => (
                <div key={stat.label} className="flex flex-col-reverse gap-3 border-t border-white/15 pt-4">
                  <dt className="type-meta text-neutral-400">{stat.label}</dt>
                  <dd className="type-section tabular-nums">{String(stat.value).padStart(2, '0')}</dd>
                </div>
              ))}
            </dl>
          </article>

          {/* Navigation and contact CTA. */}
          <article data-combo="contact">
            <ul className="type-small mb-16 flex flex-wrap gap-x-8 gap-y-2 text-neutral-300">
              {experienceSection.howIWork.flow.map((step) => (
                <li key={step}>{step}</li>
              ))}
            </ul>
            <p className="type-editorial-heading">{contact.heading}</p>
            <p className="type-body mt-6 max-w-[55ch] text-neutral-300">{contact.body}</p>
            <p className="type-meta mt-8 text-neutral-400">{contact.footerNote}</p>
          </article>
        </div>
      </section>
    </main>
  )
}
