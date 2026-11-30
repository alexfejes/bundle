// ─────────────────────────────────────────────────────────────────────────────
// apps/web/src/App.jsx  —  the modern consumer. Only uses Button.
// ─────────────────────────────────────────────────────────────────────────────

// >>> FIX 6 of 7 — CHANGE the import below so it reads:
//
//     import { Button } from '@repo/ui/button'
//
// (just type `/button` after `@repo/ui`).
//
// Why: '@repo/ui' is the barrel ("." → packages/ui/src/index.js). Even though
// we only ask for Button, the bundler has to evaluate index.js, which also
// pulls in HeavyChart.jsx. '@repo/ui/button' is a subpath export that points
// straight at packages/ui/src/Button.jsx, so the bundler never even opens
// index.js or HeavyChart.jsx.
import { Button } from '@repo/ui'

import { useState } from 'react'
import { SettingsPanel } from './SettingsPanel.jsx'

export default function App() {
  // How many teammates were invited (the button visibly does something).
  const [invited, setInvited] = useState(0)

  return (
    <div className="shell">
      <header className="topbar">
        <strong>Pulse</strong>
        <nav>Dashboard · Projects · Settings</nav>
      </header>

      <main className="page">
        <h1>Settings</h1>

        <section className="card">
          <h2>Team</h2>
          <p>{invited} teammates invited this week</p>
          {/* Purple pill = Button.css made it into the build. */}
          <Button onClick={() => setInvited((n) => n + 1)}>Invite teammate</Button>
        </section>

        <SettingsPanel />
      </main>
    </div>
  )
}
