// ─────────────────────────────────────────────────────────────────────────────
// scripts/check-bundle.mjs  —  `npm run check`
// Reads the REAL files in apps/*/dist/assets and prints PASS/FAIL for every
// goal in this demo. Exits with code 1 if anything fails (CI-friendly).
// Run `npm run build` first (or `npm run verify` to do both).
// ─────────────────────────────────────────────────────────────────────────────

import { existsSync, readdirSync, readFileSync } from 'node:fs' // file system
import { join } from 'node:path' // build OS-safe paths
import { gzipSync } from 'node:zlib' // measure gzip size like Vite does
import { probeCssStripping } from './probe-css-stripping.mjs'

// THE BUDGET: max size of apps/web's own JS chunk (React lives in the separate
// vendor chunk and is not counted). Baseline is ~2.9 kB because chart code
// leaks in; after the fix it is ~1.9 kB.
const WEB_APP_CHUNK_BUDGET_KB = 2.5

let failures = 0 // count of failed checks → decides the exit code

// Print one result line and remember failures.
function check(ok, label, detail = '') {
  if (!ok) failures++
  console.log(`  ${ok ? '\x1b[32mPASS\x1b[0m' : '\x1b[31mFAIL\x1b[0m'}  ${label}${detail ? `  (${detail})` : ''}`)
}

// Load every .js and .css file in apps/<app>/dist/assets with its size.
// Sizes use 1 kB = 1000 bytes, the same unit Vite prints after a build.
function readAssets(app) {
  const dir = join('apps', app, 'dist', 'assets')
  if (!existsSync(dir)) return null // app was never built
  const files = readdirSync(dir).map((name) => {
    const buf = readFileSync(join(dir, name))
    return { name, kb: buf.length / 1000, gzKb: gzipSync(buf).length / 1000, text: buf.toString('utf8') }
  })
  return {
    js: files.filter((f) => f.name.endsWith('.js')),
    css: files.filter((f) => f.name.endsWith('.css')),
    // The app's own chunk is "index-<hash>.js"; "vendor-<hash>.js" is React.
    appChunk: files.find((f) => f.name.startsWith('index-') && f.name.endsWith('.js')),
  }
}

// Print a size table for one app's assets.
function printSizes(assets) {
  for (const f of [...assets.css, ...assets.js]) {
    console.log(`        ${f.name.padEnd(28)} ${f.kb.toFixed(2).padStart(7)} kB   gzip ${f.gzKb.toFixed(2).padStart(6)} kB`)
  }
}

// Helpers: does any JS / CSS file contain this string?
const jsHas = (a, s) => a.js.some((f) => f.text.includes(s))
const cssHas = (a, s) => a.css.some((f) => f.text.includes(s))

// ── apps/web ────────────────────────────────────────────────────────────────
console.log('\n\x1b[1mapps/web\x1b[0m  (imports Button only)')
const web = readAssets('web')
if (!web) {
  check(false, 'apps/web/dist exists', 'run npm run build')
} else {
  printSizes(web)
  // 1. Bundle budget.
  check(
    web.appChunk.kb <= WEB_APP_CHUNK_BUDGET_KB,
    `app chunk within ${WEB_APP_CHUNK_BUDGET_KB.toFixed(2)} kB budget`,
    `${web.appChunk.kb.toFixed(2)} kB`,
  )
  // 2. HeavyChart must be gone. Both marker strings survive minification.
  check(!jsHas(web, '[HeavyChart]'), 'no HeavyChart init code in JS', 'string "[HeavyChart]"')
  check(!jsHas(web, 'heavy-chart'), 'no HeavyChart component in JS', 'string "heavy-chart"')
  // 3. Button.css must still be emitted, with both variants.
  check(cssHas(web, '.ui-button{'), 'Button.css present in dist CSS', '.ui-button')
  check(cssHas(web, '.ui-button--ghost'), 'ghost variant present', '.ui-button--ghost')
}

// ── apps/legacy-admin ───────────────────────────────────────────────────────
console.log('\n\x1b[1mapps/legacy-admin\x1b[0m  (imports Button + HeavyChart from root "@repo/ui")')
const admin = readAssets('legacy-admin')
if (!admin) {
  check(false, 'apps/legacy-admin/dist exists', 'build failed? check that "." is in exports')
} else {
  printSizes(admin)
  // Backward compatibility: it still builds and still contains the chart.
  check(jsHas(admin, 'heavy-chart'), 'root "@repo/ui" import still works (chart bundled)')
  check(cssHas(admin, '.ui-button{'), 'Button.css present in dist CSS')
  // Informational: which init style is in the bundle?
  const mode = jsHas(admin, 'lazy init') ? 'lazy (on first render)' : jsHas(admin, 'eager init') ? 'eager (on import)' : 'unknown'
  console.log(`  INFO  HeavyChart initialisation: ${mode}`)
}

// ── Portability: a bundler that trusts "sideEffects" for CSS ────────────────
console.log('\n\x1b[1mportability probe\x1b[0m  (Rolldown + style-loader-like CSS, no Vite CSS safety net)')
const probe = await probeCssStripping()
check(probe.cssKept, 'Button.css survives when the bundler trusts package.json')
check(!probe.heavyChartLeaked, 'HeavyChart tree-shaken in that bundler too')

// ── Summary + exit code ─────────────────────────────────────────────────────
console.log(failures ? `\n\x1b[31m${failures} check(s) failed\x1b[0m\n` : '\n\x1b[32mAll checks passed\x1b[0m\n')
process.exit(failures ? 1 : 0)
