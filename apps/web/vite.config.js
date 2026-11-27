// ─────────────────────────────────────────────────────────────────────────────
// Vite config for this consumer app (identical in apps/web and apps/legacy-admin)
// ─────────────────────────────────────────────────────────────────────────────
// Vite turns JSX into JS (also for the JSX inside packages/ui).
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

export default defineConfig({
  plugins: [react()],
  build: {
    // Wipe dist/ before each build so old files never skew a measurement.
    emptyOutDir: true,
    // Print gzip sizes in the terminal after each build.
    reportCompressedSize: true,
    // Vite 8 bundles with Rolldown; these options go straight to it.
    rolldownOptions: {
      output: {
        codeSplitting: {
          groups: [
            // Anything from node_modules (React, react-dom) goes into its own
            // "vendor" chunk. React is the same size no matter what we do, so
            // separating it lets the size budget measure only OUR code: the
            // app + whatever it pulled in from packages/ui.
            // (@repo/ui is a symlink to packages/ui, so it is NOT matched here.)
            { name: 'vendor', test: /node_modules[\/]/ },
          ],
        },
      },
    },
  },
})
