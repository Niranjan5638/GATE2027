import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Served from https://niranjan5638.github.io/GATE2027/ — every asset URL is relative to that base.
export default defineConfig({
  base: '/GATE2027/',
  plugins: [react()],
  build: { outDir: 'dist', assetsDir: 'assets', sourcemap: false },
})
