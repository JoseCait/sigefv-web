import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// base './' permite publicar en GitHub Pages sin importar el nombre del repositorio
export default defineConfig({
  base: '/sigefv-web/',
  plugins: [react()],
  build: { chunkSizeWarningLimit: 2500 },
})
