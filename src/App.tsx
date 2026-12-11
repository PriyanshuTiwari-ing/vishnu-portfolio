import { lazy, Suspense } from 'react'
import { Navigate, Route, Routes } from 'react-router'

import Home from '@/pages/home'

const SetupCheck = lazy(() => import('@/pages/setup-check'))
const TypographySpecimen = lazy(() => import('@/pages/typography-specimen'))

/**
 * Routes. `/` is the redesign, built section by section. `/setup-check` and
 * `/typography` are temporary verification pages; `/project/:slug` and the
 * 404 page return later in Phase 2.
 */
export default function App() {
  return (
    <Suspense fallback={null}>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/setup-check" element={<SetupCheck />} />
        <Route path="/typography" element={<TypographySpecimen />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Suspense>
  )
}
