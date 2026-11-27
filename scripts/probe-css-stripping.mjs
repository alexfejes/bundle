// ─────────────────────────────────────────────────────────────────────────────
// scripts/probe-css-stripping.mjs
// "Would Button.css survive in a bundler that TRUSTS package.json sideEffects?"
// ─────────────────────────────────────────────────────────────────────────────
// Why this exists: Vite 8 happens to protect plain .css imports. Its CSS plugin
// marks every .css module "no-treeshake", which overrides package.json
// (see node_modules/vite/dist/node/chunks/node.js, search "no-treeshake").
// So in Vite, `"sideEffects": false` does NOT strip Button.css.
//
// But @repo/ui is a shared package. Bundler setups that DO trust the flag for
// CSS (webpack + style-loader / mini-css-extract-plugin, esbuild, Rolldown/Rollup
// with a simple CSS plugin, etc.) drop `import './Button.css'` without an error.
// This probe recreates that setup with Rolldown (already installed: it is
// Vite 8's bundler) plus a tiny style-loader-style plugin that does NOT
// override side effects, then checks whether the CSS made it into the bundle.
//
// Run on its own:   node scripts/probe-css-stripping.mjs
// Also run by:      scripts/check-bundle.mjs  (npm run check)

import { readFileSync } from 'node:fs' // read the .css file contents
import { fileURLToPath } from 'node:url' // detect "was I run directly?"
import { rolldown } from 'rolldown' // the bundler engine inside Vite 8

export async function probeCssStripping() {
  // Bundle apps/web exactly as its source imports it (barrel or subpath).
  const bundle = await rolldown({
    input: 'apps/web/src/main.jsx',
    // Leave React out: we only care about our own code + @repo/ui.
    external: [/^react/],
    // Let Rolldown compile JSX itself (no Vite plugins involved).
    transform: { jsx: 'react-jsx' },
    plugins: [
      {
        name: 'style-loader-like',
        // When the bundler loads a .css file, turn it into JS that injects a
        // <style> tag, like webpack's style-loader does.
        load(id) {
          if (!id.endsWith('.css')) return null // not CSS: let Rolldown handle it
          const css = readFileSync(id, 'utf8')
          return {
            code: `const s = document.createElement('style'); s.textContent = ${JSON.stringify(css)}; document.head.appendChild(s)`,
            moduleType: 'js', // tell Rolldown this is now JavaScript
            // NOTE: no `moduleSideEffects` here. That is the point: the
            // decision is left to packages/ui/package.json "sideEffects".
          }
        },
      },
    ],
  })

  // Generate the output in memory (nothing is written to disk).
  const { output } = await bundle.generate({ format: 'esm', minify: true })
  const code = output[0].code

  return {
    cssKept: code.includes('.ui-button'), //       did Button.css survive?
    heavyChartLeaked: code.includes('[HeavyChart]'), // did chart code leak?
    bytes: code.length,
  }
}

// When run directly (node scripts/probe-css-stripping.mjs), print the result.
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const r = await probeCssStripping()
  console.log(`Button.css kept: ${r.cssKept} | HeavyChart leaked: ${r.heavyChartLeaked} | ${r.bytes} bytes`)
}
