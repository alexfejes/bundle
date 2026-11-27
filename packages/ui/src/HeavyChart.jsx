// ─────────────────────────────────────────────────────────────────────────────
// packages/ui/src/HeavyChart.jsx  —  big, expensive component
// ─────────────────────────────────────────────────────────────────────────────
// Strings we grep for in dist/ to prove this file leaked into a bundle:
//   "[HeavyChart]"   (the console message logged when the data is prepared)
//   "heavy-chart"    (the className on the wrapper <figure>)

// How many raw data points to generate: enough to cost real CPU on load.
const POINT_COUNT = 5000

// Builds everything the chart needs: raw points, a downsampled line, a
// smoothed line, axis domains, tick values and summary stats.
// DEFINING this function is free. CALLING it is the expensive part.
// The whole demo is about WHEN it gets called.
function prepareChartData(count) {
  const points = buildSeries(count) //            5000 raw points
  const sampled = downsample(points, 200) //      ~200 points to draw
  const yDomain = extent(sampled, 'y') //         [min, max] for the Y axis
  return {
    points,
    sampled,
    smooth: movingAverage(sampled, 8), //         smoothed trend line
    xDomain: extent(sampled, 'x'), //             [min, max] for the X axis
    yDomain,
    ticks: niceTicks(yDomain, 5), //              round numbers for gridlines
    stats: summarize(points), //                  min / max / mean / change
  }
}

// ═════════════════════════════════════════════════════════════════════════════
// BASELINE: EAGER INITIALISATION  (comment out these 2 lines in STEP 3)
// ═════════════════════════════════════════════════════════════════════════════
// These run at MODULE EVALUATION: the moment any file imports this module
// (even indirectly through the barrel index.js) the chart data is built and a
// message is logged. Top-level work like this is a SIDE EFFECT, so the bundler
// must keep it, plus every helper it calls, even in apps/web, which never
// renders <HeavyChart />.
const CHART_DATA = prepareChartData(POINT_COUNT)
console.info('[HeavyChart] eager init: prepared', CHART_DATA.points.length, 'points at module load')

// ═════════════════════════════════════════════════════════════════════════════
// STEP 3 FIX: LAZY INITIALISATION  (select this block and uncomment it live)
// ═════════════════════════════════════════════════════════════════════════════
// // A module-level cache. `null` means "not built yet". Declaring a variable
// // runs nothing, so importing this module no longer does any work.
// let chartDataCache = null
//
// // getChartData() is now the only way to reach the data. Nothing is
// // computed until a component actually calls it.
// function getChartData() {
//   // First call: build the data once and remember it.
//   if (chartDataCache === null) {
//     chartDataCache = prepareChartData(POINT_COUNT)
//     // Same "[HeavyChart]" prefix, but it fires on FIRST RENDER, not on
//     // import. You can see the difference in the Firefox console.
//     console.info('[HeavyChart] lazy init: prepared', chartDataCache.points.length, 'points on first render')
//   }
//   // Every later call returns the cached object: no rebuild.
//   return chartDataCache
// }

// ── The component ────────────────────────────────────────────────────────────
export function HeavyChart({ width = 640, height = 260, title = 'Revenue forecast' }) {
  // BASELINE: read the object that was already built at import time.
  const data = CHART_DATA
  // STEP 3 FIX: comment out the line above and uncomment this one, so the
  // data is built on the first render instead of on import:
  // const data = getChartData()

  // Pixel padding on the left/bottom for the axis labels.
  const pad = 36
  // Scales map data values to pixel positions inside the SVG.
  const sx = linearScale(data.xDomain, [pad, width - 8])
  const sy = linearScale(data.yDomain, [height - pad, 8])

  return (
    <figure className="heavy-chart" style={{ margin: 0, fontFamily: 'system-ui, sans-serif' }}>
      <figcaption style={{ fontWeight: 600, marginBottom: 8 }}>{title}</figcaption>
      <svg width={width} height={height} role="img" aria-label={title}>
        {data.ticks.map((t) => (
          <g key={t}>
            <line x1={pad} x2={width - 8} y1={sy(t)} y2={sy(t)} stroke="#e5e7eb" />
            <text x={4} y={sy(t) + 4} fontSize="10" fill="#6b7280">{Math.round(t)}</text>
          </g>
        ))}
        <path d={toPath(data.sampled, sx, sy)} fill="none" stroke="#c4b5fd" strokeWidth="1" />
        <path d={toPath(data.smooth, sx, sy)} fill="none" stroke="#7c3aed" strokeWidth="2.5" />
      </svg>
      <dl style={{ display: 'flex', gap: 24, fontSize: 13 }}>
        <div><dt>Min</dt><dd>{formatCurrency(data.stats.min)}</dd></div>
        <div><dt>Max</dt><dd>{formatCurrency(data.stats.max)}</dd></div>
        <div><dt>Mean</dt><dd>{formatCurrency(data.stats.mean)}</dd></div>
        <div><dt>Change</dt><dd>{formatPercent(data.stats.change / 100)}</dd></div>
      </dl>
    </figure>
  )
}

export default HeavyChart

// ── Helpers (plain function declarations: defining them runs nothing) ───────
// In the baseline, prepareChartData() calls these at import time, so they ALL
// end up in apps/web/dist. After STEP 3 none of them do.

// Fake revenue data: a seasonal sine wave + upward trend + noise.
function buildSeries(count) {
  const points = new Array(count)
  for (let i = 0; i < count; i++) {
    const seasonal = Math.sin(i / 90) * 40
    const trend = i * 0.05
    const noise = Math.cos(i * 12.9898) * 8
    points[i] = { x: i, y: 200 + seasonal + trend + noise }
  }
  return points
}

// Keep every Nth point so we draw ~`target` points instead of 5000.
function downsample(points, target) {
  const step = Math.max(1, Math.floor(points.length / target))
  const out = []
  for (let i = 0; i < points.length; i += step) out.push(points[i])
  return out
}

// Rolling average over `windowSize` points to smooth the line.
function movingAverage(points, windowSize) {
  const out = []
  let sum = 0
  for (let i = 0; i < points.length; i++) {
    sum += points[i].y
    if (i >= windowSize) sum -= points[i - windowSize].y
    out.push({ x: points[i].x, y: sum / Math.min(i + 1, windowSize) })
  }
  return out
}

// [smallest, largest] value of `key` across the points.
function extent(points, key) {
  let min = Infinity
  let max = -Infinity
  for (const p of points) {
    if (p[key] < min) min = p[key]
    if (p[key] > max) max = p[key]
  }
  return [min, max]
}

// Returns a function mapping a data value (domain) to a pixel (range).
function linearScale([d0, d1], [r0, r1]) {
  const span = d1 - d0 || 1
  return (v) => r0 + ((v - d0) / span) * (r1 - r0)
}

// "Nice" round tick values (1, 2, 5 × 10^n steps) for the Y axis.
function niceTicks([min, max], count) {
  const raw = (max - min) / count
  const mag = Math.pow(10, Math.floor(Math.log10(raw)))
  const step = [1, 2, 5, 10].map((m) => m * mag).find((s) => s >= raw) ?? raw
  const ticks = []
  for (let t = Math.ceil(min / step) * step; t <= max; t += step) ticks.push(t)
  return ticks
}

// Points → SVG path string: "M x,y L x,y L x,y ..."
function toPath(points, sx, sy) {
  return points
    .map((p, i) => `${i === 0 ? 'M' : 'L'}${sx(p.x).toFixed(1)},${sy(p.y).toFixed(1)}`)
    .join(' ')
}

// Min / max / mean / % change from first to last point.
function summarize(points) {
  const [min, max] = extent(points, 'y')
  const mean = points.reduce((acc, p) => acc + p.y, 0) / points.length
  const first = points[0].y
  const last = points[points.length - 1].y
  return { min, max, mean, change: ((last - first) / first) * 100 }
}

// Formatters are created inside functions (not at the top level) so that
// importing this file never constructs anything on its own.
function formatCurrency(v) {
  return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(v)
}
function formatPercent(v) {
  return new Intl.NumberFormat('en-US', { style: 'percent', maximumFractionDigits: 1, signDisplay: 'always' }).format(v)
}
