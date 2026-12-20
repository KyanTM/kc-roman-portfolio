// Het echte adres van de site. Zoekmachines krijgen per pagina één vaste link, altijd met een schuine streep op het einde.
export const SITE = 'https://kyancollier.be'
export const pad = (p) => (p.endsWith('/') ? p : `${p}/`)
export const kanoniek = (p) => ({ rel: 'canonical', href: SITE + pad(p) })
