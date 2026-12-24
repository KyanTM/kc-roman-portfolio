// Schrijft na de build een sitemap met elke pagina in elke taal, zodat zoekmachines alles vinden. De projecten komen uit projecten.js.
import { writeFileSync } from 'node:fs'
import { PROJECTEN } from '../src/projecten.js'
import { inTaal, SITE, TALEN, versies } from '../src/adres.js'

const paden = ['/', '/projecten', ...PROJECTEN.map((p) => `/projecten/${p.id}`), '/atelier', '/cv', '/contact']
const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${paden.flatMap((p) => TALEN.map((t) => `  <url><loc>${SITE}${inTaal(t, p)}</loc>${versies(p).map(([taal, adres]) => `<xhtml:link rel="alternate" hreflang="${taal}" href="${adres}"/>`).join('')}</url>`)).join('\n')}
</urlset>
`
writeFileSync('dist/client/sitemap.xml', xml)
console.log(`sitemap.xml met ${paden.length} pagina's in ${TALEN.length} talen`)
