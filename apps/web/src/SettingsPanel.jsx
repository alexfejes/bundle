// ─────────────────────────────────────────────────────────────────────────────
// apps/web/src/SettingsPanel.jsx  —  second file in apps/web that uses Button.
// ─────────────────────────────────────────────────────────────────────────────
// Why it matters: if even ONE file in the app still imports from the barrel,
// the barrel (and HeavyChart with it) comes back. Every import site in
// apps/web has to move to the subpath, not just App.jsx.

// >>> FIX 7 of 7 — CHANGE the import below so it reads:
//
//     import { Button } from '@repo/ui/button'
//
// (just type `/button` after `@repo/ui`, same as FIX 6 in App.jsx).
import { Button } from '@repo/ui'

export function SettingsPanel() {
  return (
    <section className="card">
      <h2>Profile</h2>
      <label>
        Display name
        <input defaultValue="Sam Rivera" />
      </label>
      {/* Two Button variants: primary (filled) and ghost (outlined). */}
      <div className="actions">
        <Button>Save changes</Button>
        <Button variant="ghost">Cancel</Button>
      </div>
    </section>
  )
}
