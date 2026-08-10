import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Build do frontend React (SPA) — gera arquivos estáticos em ./dist
// que serão servidos pelo Hono via serveStatic (separação frontend/backend).
export default defineConfig({
  plugins: [react()],
  root: 'src/client',
  build: {
    outDir: '../../dist',
    emptyOutDir: false, // preserva o worker.js gerado pelo build separado
  },
})
