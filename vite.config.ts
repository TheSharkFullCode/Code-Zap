// Configuración de Vite: puerto propio (5180) para no chocar con el juego viejo (5173).
import { defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  server: { port: 5180, strictPort: true },
  preview: { port: 5181, strictPort: true },
  test: { include: ['src/**/*.test.ts'] },
})
