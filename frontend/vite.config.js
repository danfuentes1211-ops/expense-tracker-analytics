import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

const currentDir = path.dirname(fileURLToPath(import.meta.url))

export default defineConfig({
  plugins: [react()],
  // Lee el .env de la raiz del monorepo (VITE_API_URL, etc.)
  envDir: path.resolve(currentDir, '..'),
  server: {
    port: 5173,
  },
})
