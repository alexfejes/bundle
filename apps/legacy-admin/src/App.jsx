// ─────────────────────────────────────────────────────────────────────────────
// apps/legacy-admin/src/App.jsx  —  the OLD consumer. DO NOT CHANGE THIS FILE.
// ─────────────────────────────────────────────────────────────────────────────
// It imports from the package root ("."). It is the backward-compatibility
// check: once we add an "exports" map to packages/ui/package.json, any path
// NOT listed there becomes un-importable. If we forgot ".", this import would
// fail the build with "Missing "." specifier in "@repo/ui" package".
import { Button, HeavyChart } from '@repo/ui'

import { useState } from 'react'

export default function App() {
  // Chart is hidden until you click, so in Firefox you can watch the
  // "[HeavyChart] ..." console message: eager = logs on page load,
  // lazy (after FIX 2–4) = logs only when the chart first renders.
  const [showChart, setShowChart] = useState(false)

  return (
    <main>
      <h1>apps/legacy-admin</h1>
      <p>Still imports Button AND HeavyChart from the root "@repo/ui" entry.</p>

      <Button onClick={() => setShowChart((s) => !s)}>
        {showChart ? 'Hide' : 'Show'} revenue chart
      </Button>

      <div style={{ marginTop: 24 }}>{showChart && <HeavyChart />}</div>
    </main>
  )
}
