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
  // Simple click counter so the button visibly does something on camera.
  const [count, setCount] = useState(0)

  return (
    <main>
      <h1>apps/web</h1>
      <p>Uses only &lt;Button /&gt; from @repo/ui. The chart code should NOT be in this bundle.</p>

      {/* If Button.css made it into dist/, this is a purple pill.
          If it was silently stripped, it is a plain grey browser button. */}
      <Button onClick={() => setCount((c) => c + 1)}>Clicked {count} times</Button>

      <SettingsPanel />
    </main>
  )
}
