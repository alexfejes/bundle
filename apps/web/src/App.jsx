import { Button } from '@repo/ui'

import { useState } from 'react'
import { SettingsPanel } from './SettingsPanel.jsx'

export default function App() {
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
          <Button onClick={() => setInvited((n) => n + 1)}>Invite teammate</Button>
        </section>

        <SettingsPanel />
      </main>
    </div>
  )
}
