import { MotionConfig } from 'motion/react'
import type { ReactNode } from 'react'

import { GlassProvider } from '@/components/glassyui/glass-provider'
import { SmoothScroll } from '@/components/providers/smooth-scroll'

/**
 * App-wide providers, in one place:
 * - GlassProvider: Glassy UI theme, quality and reduced-motion/transparency preferences.
 *   Dark by default, matching both the live site and the reference.
 * - MotionConfig reducedMotion="user": Motion components honour prefers-reduced-motion.
 * - SmoothScroll: the single Lenis instance synced to GSAP ScrollTrigger.
 */
export function AppProviders({ children }: { children: ReactNode }) {
  return (
    <GlassProvider defaultTheme="dark">
      <MotionConfig reducedMotion="user">
        <SmoothScroll>{children}</SmoothScroll>
      </MotionConfig>
    </GlassProvider>
  )
}
