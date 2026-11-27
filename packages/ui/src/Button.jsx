// ─────────────────────────────────────────────────────────────────────────────
// packages/ui/src/Button.jsx  —  small, cheap component
// ─────────────────────────────────────────────────────────────────────────────

// A "side-effect import": it imports nothing by name. Its only job is to make
// the bundler emit Button.css. Because nothing is imported FROM it, a bundler
// that believes the package has no side effects is allowed to delete this
// line — that is the "silent CSS stripping" risk we test in step 2.
import './Button.css'

// Named export so it works with both:
//   import { Button } from '@repo/ui'         (barrel, legacy-admin)
//   import { Button } from '@repo/ui/button'  (subpath, apps/web after fix)
export function Button({ variant = 'primary', children, ...rest }) {
  // `ui-button` is the class Button.css styles. We also grep dist/ for it.
  // `ui-button--primary` / `ui-button--ghost` pick the colour variant.
  return (
    <button type="button" className={`ui-button ui-button--${variant}`} {...rest}>
      {children}
    </button>
  )
}

// Default export too, so `import Button from '@repo/ui/button'` also works.
export default Button
