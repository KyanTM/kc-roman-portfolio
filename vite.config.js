import { defineConfig } from 'vite'
import { tanstackStart } from '@tanstack/react-start/plugin/vite'
import react from '@vitejs/plugin-react'

// Elke pagina wordt bij het bouwen als HTML weggeschreven in dist/client. Een gewone webhost volstaat.
export default defineConfig({
  server: { host: '127.0.0.1', port: 5284, strictPort: true },
  plugins: [
    tanstackStart({ prerender: { enabled: true, crawlLinks: true, failOnError: true }, pages: [{ path: '/404' }] }),
    react(),
  ],
})
