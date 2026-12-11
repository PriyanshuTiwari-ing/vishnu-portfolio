import { lazy, Suspense } from 'react'
import { Navigate, Route, Routes } from 'react-router'

import SetupCheck from '@/pages/setup-check'

const TypographySpecimen = lazy(() => import('@/pages/typography-specimen'))

/**
 * Routes. The live site has `/`, `/project/:slug` and a 404; those return in
 * Phase 2. Until then `/` shows the temporary setup check and `/typography`
 * the temporary type specimen.
 */
export default function App() {
  return (
    <Routes>
      <Route path="/" element={<SetupCheck />} />
      <Route
        path="/typography"
        element={
          <Suspense fallback={null}>
            <TypographySpecimen />
          </Suspense>
        }
      />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}
