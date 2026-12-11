import { useSyncExternalStore } from 'react'

const QUERY = '(prefers-reduced-motion: reduce)'

function subscribe(onChange: () => void) {
  const list = window.matchMedia(QUERY)
  list.addEventListener('change', onChange)
  return () => list.removeEventListener('change', onChange)
}

/**
 * True when the visitor asks for reduced motion. Updates live if the OS
 * setting changes. Use it to skip Lenis, the intro loader and scroll scenes;
 * GSAP code should prefer gsap.matchMedia() with mediaConditions from '@/lib/gsap'.
 */
export function usePrefersReducedMotion() {
  return useSyncExternalStore(
    subscribe,
    () => window.matchMedia(QUERY).matches,
    () => false,
  )
}
