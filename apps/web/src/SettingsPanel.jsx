import { Button } from '@repo/ui'

export function SettingsPanel() {
  return (
    <section className="card">
      <h2>Profile</h2>
      <label>
        Display name
        <input defaultValue="Sam Rivera" />
      </label>
      <div className="actions">
        <Button>Save changes</Button>
        <Button variant="ghost">Cancel</Button>
      </div>
    </section>
  )
}
