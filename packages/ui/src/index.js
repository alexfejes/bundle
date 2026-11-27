// ─────────────────────────────────────────────────────────────────────────────
// packages/ui/src/index.js  —  the "barrel" file (root entry: "@repo/ui")
// ─────────────────────────────────────────────────────────────────────────────
// A barrel re-exports everything from one place so consumers can write
//   import { Button } from '@repo/ui'
// The catch: to resolve that ONE import, the bundler has to load and evaluate
// EVERY module listed here. If any of them runs code at the top level
// (HeavyChart.jsx does, in the baseline), the bundler must assume that code
// matters and keep it — even if the app never uses HeavyChart.
//
// This file does NOT change during the demo. Backward compatibility depends
// on it: apps/legacy-admin keeps importing from "@repo/ui" (this file).

// Re-export the Button component. Button.jsx itself imports Button.css.
export { Button } from './Button.jsx'

// Re-export HeavyChart. In the baseline, this line is what drags the chart
// code (and its eager top-level work) into apps/web/dist.
export { HeavyChart } from './HeavyChart.jsx'
