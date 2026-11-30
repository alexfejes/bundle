const POINT_COUNT = 5000

function prepareChartData(count) {
  const points = buildSeries(count)
  const sampled = downsample(points, 200)
  const yDomain = extent(sampled, 'y')
  return {
    points,
    sampled,
    smooth: movingAverage(sampled, 8),
    xDomain: extent(sampled, 'x'),
    yDomain,
    ticks: niceTicks(yDomain, 5),
    stats: summarize(points),
  }
}

const CHART_DATA = prepareChartData(POINT_COUNT)
console.info('[HeavyChart] eager init: prepared', CHART_DATA.points.length, 'points at module load')

export function HeavyChart({ width = 640, height = 260, title = 'Revenue forecast' }) {
  const data = CHART_DATA

  const pad = 36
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

function downsample(points, target) {
  const step = Math.max(1, Math.floor(points.length / target))
  const out = []
  for (let i = 0; i < points.length; i += step) out.push(points[i])
  return out
}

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

function extent(points, key) {
  let min = Infinity
  let max = -Infinity
  for (const p of points) {
    if (p[key] < min) min = p[key]
    if (p[key] > max) max = p[key]
  }
  return [min, max]
}

function linearScale([d0, d1], [r0, r1]) {
  const span = d1 - d0 || 1
  return (v) => r0 + ((v - d0) / span) * (r1 - r0)
}

function niceTicks([min, max], count) {
  const raw = (max - min) / count
  const mag = Math.pow(10, Math.floor(Math.log10(raw)))
  const step = [1, 2, 5, 10].map((m) => m * mag).find((s) => s >= raw) ?? raw
  const ticks = []
  for (let t = Math.ceil(min / step) * step; t <= max; t += step) ticks.push(t)
  return ticks
}

function toPath(points, sx, sy) {
  return points
    .map((p, i) => `${i === 0 ? 'M' : 'L'}${sx(p.x).toFixed(1)},${sy(p.y).toFixed(1)}`)
    .join(' ')
}

function summarize(points) {
  const [min, max] = extent(points, 'y')
  const mean = points.reduce((acc, p) => acc + p.y, 0) / points.length
  const first = points[0].y
  const last = points[points.length - 1].y
  return { min, max, mean, change: ((last - first) / first) * 100 }
}

function formatCurrency(v) {
  return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(v)
}
function formatPercent(v) {
  return new Intl.NumberFormat('en-US', { style: 'percent', maximumFractionDigits: 1, signDisplay: 'always' }).format(v)
}
