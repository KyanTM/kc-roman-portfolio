// De vier projecten. De teksten staan per taal in de map taal. De gevel en de deuren komen uit bron/poorten.py, het mozaïek uit bron/uitknippen.py.
// gat: waar de deur zit in de gevel van 4 bij 6 meter: [breedte, hoogte, vanaf de grond]
export const PROJECTEN = [
  {
    id: 'artrium',
    naam: 'Artrium',
    vertrek: 'rood',
    gevel: 'artrium',
    gat: [1.18, 2.35, 0.5075],
    mozaiek: 'artrium',
  },
  {
    id: 'tismrover',
    naam: 'Tismrover',
    vertrek: 'steen',
    gevel: 'tismrover',
    gat: [1.48, 2.41, 0.42],
    mozaiek: 'rover',
  },
  {
    id: 'feest-op-tafel',
    naam: 'Feest op Tafel',
    vertrek: 'groen',
    gevel: 'feest',
    gat: [1.5, 2.75, 0.28],
    mozaiek: 'feest',
  },
  {
    id: 'kvv-rauw',
    naam: 'KVV Rauw',
    vertrek: 'oker',
    gevel: 'kvv',
    gat: [1.6, 2.27, 0.28],
    mozaiek: 'kvv',
  },
]
export const zoekProject = (id, lijst = PROJECTEN) => lijst.find((p) => p.id === id)
export function buren(id, lijst = PROJECTEN) {
  const i = lijst.findIndex((p) => p.id === id)
  const n = lijst.length
  return { nummer: i + 1, totaal: n, vorige: lijst[(i + n - 1) % n], volgende: lijst[(i + 1) % n] }
}
