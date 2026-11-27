// ─────────────────────────────────────────────────────────────────────────────
// apps/web/src/SettingsPanel.jsx  —  second file in apps/web that uses Button.
// ─────────────────────────────────────────────────────────────────────────────
// Why it matters: if even ONE file in the app still imports from the barrel,
// the barrel (and HeavyChart with it) comes back. Every import site in
// apps/web has to move to the subpath, not just App.jsx.

// BASELINE: barrel import.
import { Button } from '@repo/ui'

// STEP 3 FIX: comment out the line above and uncomment this one.
// import { Button } from '@repo/ui/button'

export function SettingsPanel() {
  return (
    <section style={{ marginTop: 32 }}>
      <h2>Settings</h2>
      {/* Two variants so you can confirm both CSS classes survived the build. */}
      <div style={{ display: 'flex', gap: 12 }}>
        <Button>Save</Button>
        <Button variant="ghost">Cancel</Button>
      </div>
    </section>
  )
}
