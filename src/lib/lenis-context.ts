import type Lenis from 'lenis'
import { createContext } from 'react'

/** The app's Lenis instance; null when smooth scrolling is off. Provided by SmoothScroll. */
export const LenisContext = createContext<Lenis | null>(null)
