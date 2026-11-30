import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { gzipSync } from 'node:zlib'
import { probeCssStripping } from './probe-css-stripping.mjs'

const WEB_APP_CHUNK_BUDGET_KB = 2.5

let failures = 0

function check(ok, label, detail = '') {
  if (!ok) failures++
  console.log(`  ${ok ? '\x1b[32mPASS\x1b[0m' : '\x1b[31mFAIL\x1b[0m'}  ${label}${detail ? `  (${detail})` : ''}`)
}

function readAssets(app) {
  const dir = join('apps', app, 'dist', 'assets')
  if (!existsSync(dir)) return null
  const files = readdirSync(dir).map((name) => {
    const buf = readFileSync(join(dir, name))
    return { name, kb: buf.length / 1000, gzKb: gzipSync(buf).length / 1000, text: buf.toString('utf8') }
  })
  return {
    js: files.filter((f) => f.name.endsWith('.js')),
    css: files.filter((f) => f.name.endsWith('.css')),
    appChunk: files.find((f) => f.name.startsWith('index-') && f.name.endsWith('.js')),
  }
}

function printSizes(assets) {
  for (const f of [...assets.css, ...assets.js]) {
    console.log(`        ${f.name.padEnd(28)} ${f.kb.toFixed(2).padStart(7)} kB   gzip ${f.gzKb.toFixed(2).padStart(6)} kB`)
  }
}

const jsHas = (a, s) => a.js.some((f) => f.text.includes(s))
const cssHas = (a, s) => a.css.some((f) => f.text.includes(s))

console.log('\n\x1b[1mapps/web\x1b[0m  (imports Button only)')
const web = readAssets('web')
if (!web) {
  check(false, 'apps/web/dist exists', 'run npm run build')
} else {
  printSizes(web)
  check(
    web.appChunk.kb <= WEB_APP_CHUNK_BUDGET_KB,
    `app chunk within ${WEB_APP_CHUNK_BUDGET_KB.toFixed(2)} kB budget`,
    `${web.appChunk.kb.toFixed(2)} kB`,
  )
  check(!jsHas(web, '[HeavyChart]'), 'no HeavyChart init code in JS', 'string "[HeavyChart]"')
  check(!jsHas(web, 'heavy-chart'), 'no HeavyChart component in JS', 'string "heavy-chart"')
  check(cssHas(web, '.ui-button{'), 'Button.css present in dist CSS', '.ui-button')
  check(cssHas(web, '.ui-button--ghost'), 'ghost variant present', '.ui-button--ghost')
}

console.log('\n\x1b[1mapps/legacy-admin\x1b[0m  (imports Button + HeavyChart from root "@repo/ui")')
const admin = readAssets('legacy-admin')
if (!admin) {
  check(false, 'apps/legacy-admin/dist exists', 'build failed? check that "." is in exports')
} else {
  printSizes(admin)
  check(jsHas(admin, 'heavy-chart'), 'root "@repo/ui" import still works (chart bundled)')
  check(cssHas(admin, '.ui-button{'), 'Button.css present in dist CSS')
  const mode = jsHas(admin, 'lazy init') ? 'lazy (on first render)' : jsHas(admin, 'eager init') ? 'eager (on import)' : 'unknown'
  console.log(`  INFO  HeavyChart initialisation: ${mode}`)
}

console.log('\n\x1b[1mportability probe\x1b[0m  (Rolldown + style-loader-like CSS, no Vite CSS safety net)')
const probe = await probeCssStripping()
check(probe.cssKept, 'Button.css survives when the bundler trusts package.json')
check(!probe.heavyChartLeaked, 'HeavyChart tree-shaken in that bundler too')

console.log(failures ? `\n\x1b[31m${failures} check(s) failed\x1b[0m\n` : '\n\x1b[32mAll checks passed\x1b[0m\n')
process.exit(failures ? 1 : 0)
