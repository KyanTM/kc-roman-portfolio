// Het echte adres van de site. Zoekmachines krijgen per pagina één vaste link, altijd met een schuine streep op het einde.
export const SITE = 'https://kyancollier.be'
export const pad = (p) => (p.endsWith('/') ? p : `${p}/`)

// Nederlands heeft geen voorvoegsel, zodat oude links blijven werken.
export const TALEN = ['nl', 'en', 'fr']
const VOORVOEGSEL = /^\/(en|fr)(?=\/|$)/
export const taalVan = (p) => VOORVOEGSEL.exec(p)?.[1] ?? 'nl'
export const zonderTaal = (p) => pad(p.replace(VOORVOEGSEL, ''))
export const inTaal = (taal, p) => pad(taal === 'nl' ? p : `/${taal}${p}`)

// Elke versie van een pagina verwijst naar de andere talen. Bij een onbekende taal is Nederlands de standaard.
export const versies = (p) => [...TALEN.map((t) => [t, SITE + inTaal(t, p)]), ['x-default', SITE + inTaal('nl', p)]]
export const hoofd = (taal = 'nl', p, { titel, uitleg }) => ({
  meta: [{ title: titel }, { name: 'description', content: uitleg }],
  links: [
    { rel: 'canonical', href: SITE + inTaal(taal, p) },
    ...versies(p).map(([hrefLang, href]) => ({ rel: 'alternate', hrefLang, href })),
  ],
})
