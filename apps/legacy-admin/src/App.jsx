// ─────────────────────────────────────────────────────────────────────────────
// apps/legacy-admin/src/App.jsx  —  the OLD consumer. DO NOT CHANGE THIS FILE.
// ─────────────────────────────────────────────────────────────────────────────
// It imports from the package root ("."). It is the backward-compatibility
// check: once we add an "exports" map to packages/ui/package.json, any path
// NOT listed there becomes un-importable. If we forgot ".", this import would
// fail the build with: "." is not exported ... from package @repo/ui
import { Button, HeavyChart } from '@repo/ui'

import { useState } from 'react'

export default function App() {
  // The chart is hidden until you click. Eager init logs "[HeavyChart] ..." on
  // page load; lazy init (after FIX 2–4) logs only when the chart first renders.
  const [showChart, setShowChart] = useState(false)

  return (
    <div className="shell">
      <header className="topbar">
        <strong>Pulse Admin</strong>
        <nav>Overview · Billing · Reports</nav>
      </header>

      <main className="page">
        <h1>Reports</h1>

        <section className="card">
          <h2>Revenue</h2>
          <p>Forecast for the next 12 months</p>
          <Button onClick={() => setShowChart((s) => !s)}>
            {showChart ? 'Hide' : 'Show'} revenue chart
          </Button>
          <div className="chart">{showChart && <HeavyChart />}</div>
        </section>
      </main>
    </div>
  )
}
