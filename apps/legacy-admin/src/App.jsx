import { Button, HeavyChart } from '@repo/ui'

import { useState } from 'react'

export default function App() {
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
