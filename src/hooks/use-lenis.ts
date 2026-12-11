import { useContext } from 'react'

import { LenisContext } from '@/lib/lenis-context'

/** The Lenis instance, or null when smooth scrolling is off (reduced motion). */
export function useLenis() {
  return useContext(LenisContext)
}
