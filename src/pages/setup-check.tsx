/**
 * TEMPORARY — setup verification page (Phase 1). Replace with the real home page in
 * Phase 2. It mounts one small, real use of every installed library so the dev
 * server, the production build and the browser console verify the whole stack.
 * It is not a design and none of its styling should be carried forward.
 */
import { createScope } from 'animejs'
import { Check } from 'lucide-react'
import { motion } from 'motion/react'
import { lazy, Suspense, useEffect, useRef, useState } from 'react'

import { GlassButton } from '@/components/glassyui/glass-button'
import { GlassSurface } from '@/components/glassyui/glass-surface'
import { Button } from '@/components/ui/button'
import { profile } from '@/data/profile'
import { projects } from '@/data/projects'
import { useLenis } from '@/hooks/use-lenis'
import { animate } from '@/lib/anime'
import { gsap, ScrollTrigger, useGSAP } from '@/lib/gsap'
import { ease } from '@/lib/motion-tokens'

const ThreeCheck = lazy(() => import('@/pages/setup-check-three'))

function Row({ label, ok }: { label: string; ok: boolean }) {
  return (
    <li className="flex items-center gap-2" data-check={label} data-ok={ok}>
      <Check aria-hidden className={ok ? 'size-4 text-green-400' : 'size-4 text-neutral-600'} />
      <span>{label}</span>
      <span className="sr-only">{ok ? 'ready' : 'not ready'}</span>
    </li>
  )
}

export default function SetupCheck() {
  const root = useRef<HTMLElement>(null)
  const animeTarget = useRef<HTMLDivElement>(null)
  const lenis = useLenis()
  const [gsapOk, setGsapOk] = useState(false)
  const [animeOk, setAnimeOk] = useState(false)
  const [motionOk, setMotionOk] = useState(false)

  useGSAP(
    () => {
      gsap.from('[data-gsap]', {
        y: 24,
        opacity: 0,
        duration: 0.6,
        ease: ease.power3Out.gsap,
        onComplete: () => setGsapOk(typeof ScrollTrigger.getAll === 'function'),
      })
    },
    { scope: root },
  )

  useEffect(() => {
    if (!animeTarget.current) return
    const scope = createScope({ root: animeTarget.current }).add(() => {
      animate(animeTarget.current!, {
        rotate: 360,
        duration: 600,
        onComplete: () => setAnimeOk(true),
      })
    })
    return () => scope.revert()
  }, [])

  return (
    <main ref={root} className="min-h-dvh bg-black p-8 font-sans text-neutral-100">
      <h1 data-gsap className="text-2xl">Setup check — {profile.name}</h1>
      <p className="mt-2 text-sm text-neutral-400">
        Temporary page. {projects.length} projects loaded from src/data.
      </p>

      <ul className="mt-6 space-y-1 text-sm" aria-label="Library status">
        <Row label="GSAP + ScrollTrigger" ok={gsapOk} />
        <Row label="Motion" ok={motionOk} />
        <Row label="Anime.js" ok={animeOk} />
        <Row label="Lenis (off under reduced motion)" ok={lenis !== null} />
      </ul>

      <div className="mt-6 flex items-center gap-4">
        <motion.div
          className="size-10 rounded bg-red-700"
          initial={{ scale: 0.6, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.5, ease: ease.expoOut.bezier }}
          onAnimationComplete={() => setMotionOk(true)}
        />
        <div ref={animeTarget} className="size-10 rounded bg-neutral-700" />
        <Button variant="outline">shadcn button</Button>
        <GlassButton>Glass button</GlassButton>
        <GlassSurface className="px-4 py-2 text-sm">Glass surface</GlassSurface>
      </div>

      <Suspense fallback={<p className="mt-6 text-sm">Loading three.js…</p>}>
        <ThreeCheck />
      </Suspense>
    </main>
  )
}
