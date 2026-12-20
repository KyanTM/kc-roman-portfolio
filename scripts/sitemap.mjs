// Schrijft na de build een sitemap met elke pagina, zodat zoekmachines alles vinden. De projecten komen uit projecten.js.
import { writeFileSync } from 'node:fs'
import { PROJECTEN } from '../src/projecten.js'
import { SITE, pad } from '../src/adres.js'

const paden = ['/', '/projecten', ...PROJECTEN.map((p) => `/projecten/${p.id}`), '/atelier', '/cv', '/contact']
const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${paden.map((p) => `  <url><loc>${SITE}${pad(p)}</loc></url>`).join('\n')}
</urlset>
`
writeFileSync('dist/client/sitemap.xml', xml)
console.log(`sitemap.xml met ${paden.length} pagina's`)
