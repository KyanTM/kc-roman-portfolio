// De drie talen van de site. Nederlands staat op het gewone adres, Engels op /en/ en Frans op /fr/.
import { useRouterState } from '@tanstack/react-router'
import { PROJECTEN } from '../projecten'
import { inTaal, TALEN, taalVan } from '../adres'
import nl from './nl'
import en from './en'
import fr from './fr'

const TEKSTEN = { nl, en, fr }
// naar: het adres van een pagina in deze taal. projecten: de feiten en de teksten van elk project samen.
const T = Object.fromEntries(TALEN.map((code) => [code, {
  ...TEKSTEN[code],
  naar: (pad) => inTaal(code, pad),
  projecten: PROJECTEN.map((p) => ({ ...p, ...TEKSTEN[code].projecten[p.id] })),
}]))
export const tekst = (code) => T[code] ?? T.nl
export const TAALNAMEN = TALEN.map((code) => ({ code, naam: TEKSTEN[code].naam, lang: TEKSTEN[code].lang }))

export const usePad = () => useRouterState({ select: (s) => s.resolvedLocation?.pathname ?? s.location.pathname })
export const useTekst = () => tekst(taalVan(usePad()))
