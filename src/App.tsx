import { Navigate, Route, Routes } from 'react-router'

import SetupCheck from '@/pages/setup-check'

/**
 * Routes. The live site has `/`, `/project/:slug` and a 404; those return in
 * Phase 2. Until then `/` shows the temporary setup check.
 */
export default function App() {
  return (
    <Routes>
      <Route path="/" element={<SetupCheck />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}
