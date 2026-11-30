import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { rolldown } from 'rolldown'

export async function probeCssStripping() {
  const bundle = await rolldown({
    input: 'apps/web/src/main.jsx',
    external: [/^react/],
    transform: { jsx: 'react-jsx' },
    plugins: [
      {
        name: 'style-loader-like',
        load(id) {
          if (!id.endsWith('.css')) return null
          const css = readFileSync(id, 'utf8')
          return {
            code: `const s = document.createElement('style'); s.textContent = ${JSON.stringify(css)}; document.head.appendChild(s)`,
            moduleType: 'js',
          }
        },
      },
    ],
  })

  const { output } = await bundle.generate({ format: 'esm', minify: true })
  const code = output[0].code

  return {
    cssKept: code.includes('.ui-button'),
    heavyChartLeaked: code.includes('[HeavyChart]'),
    bytes: code.length,
  }
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const r = await probeCssStripping()
  console.log(`Button.css kept: ${r.cssKept} | HeavyChart leaked: ${r.heavyChartLeaked} | ${r.bytes} bytes`)
}
