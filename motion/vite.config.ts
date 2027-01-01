import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// One minified script for the static homepage, no hash in the name.
export default defineConfig({
  plugins: [react()],
  define: { 'process.env.NODE_ENV': '"production"' },
  build: {
    target: 'es2020',
    outDir: '../assets/motion',
    emptyOutDir: true,
    minify: 'esbuild',
    lib: { entry: 'src/main.tsx', formats: ['iife'], name: 'akiiMotion', fileName: () => 'haltung.js' },
  },
})
