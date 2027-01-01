import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// Served as a standalone static app at https://dangilles.dev/irreducible/
export default defineConfig({
  base: '/irreducible/',
  plugins: [react()],
  server: {
    host: '127.0.0.1',
    port: 5173,
  },
  preview: {
    host: '127.0.0.1',
    port: 4173,
  },
})
