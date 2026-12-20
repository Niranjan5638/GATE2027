import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Published as a GitHub Pages *project* site:
//   https://niranjan5638.github.io/GATE2027/
// so every asset URL needs the /GATE2027/ prefix. Routing is hash based
// (see src/main.jsx) so no server rewrite is required.
export default defineConfig({
  base: '/GATE2027/',
  plugins: [react()],
  build: {
    outDir: '..',
    emptyOutDir: false,
    assetsDir: 'assets',
    sourcemap: false,
    chunkSizeWarningLimit: 1200,
  },
})
