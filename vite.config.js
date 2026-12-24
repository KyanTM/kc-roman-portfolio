import { defineConfig } from 'vite'
import { readFileSync } from 'node:fs'
import { tanstackStart } from '@tanstack/react-start/plugin/vite'
import react from '@vitejs/plugin-react'
import { muurApi } from './scripts/muur.mjs'

// Elke pagina wordt bij het bouwen als HTML weggeschreven in dist/client. Alleen de muur heeft de functies in netlify nodig.
export default defineConfig({
  // De browser verwacht een kleur in de HTML en kan hier geen var() lezen.
  define: { __THEMAKLEUR__: JSON.stringify(readFileSync('src/tokens.css', 'utf8').match(/--color-umber:\s*([^;]+)/)[1]) },
  server: { host: '127.0.0.1', port: 5284, strictPort: true },
  plugins: [
    // De muur van bezoekers werkt ook tijdens npm run dev
    { name: 'muur', configureServer: (s) => { s.middlewares.use(async (vraag, antwoord, verder) => { if (!(await muurApi(vraag, antwoord))) verder() }) } },
    // Een link naar een bestand, zoals mijn cv, is geen pagina. Zonder filter overschrijft de build de pdf met kapotte tekst.
    tanstackStart({ prerender: { enabled: true, crawlLinks: true, failOnError: true, filter: ({ path }) => !/\.\w+$/.test(path) }, pages: ['/404', '/en/404', '/fr/404'].map((path) => ({ path })) }),
    react(),
  ],
})
