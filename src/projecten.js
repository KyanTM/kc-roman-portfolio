// De vier projecten. De gevel en de deuren komen uit bron/poorten.py, het mozaïek uit bron/uitknippen.py.
// gat: waar de deur zit in de gevel van 4 bij 6 meter: [breedte, hoogte, vanaf de grond]
export const PROJECTEN = [
  {
    id: 'artrium',
    naam: 'Artrium',
    vertrek: 'rood',
    gevel: 'artrium',
    gat: [1.18, 2.35, 0.5075],
    mozaiek: 'artrium',
    mozaiekAlt: 'Mozaïek van een witte tempelpoort met de deuren open',
    zin: 'Een museum dat uit een ticket oprijst',
    lead: 'Teken iets op papier, scan het met je gsm en hang het in je eigen museum. De ingang staat gewoon op je tafel.',
    feiten: [
      ['Wat ik deed', 'Tekenblad scannen, ticket en tempelpoort'],
      ['Samen met', 'Eén medestudent'],
      ['Vak', 'Mobile & AR, 2026–2027'],
      ['Gemaakt met', 'Flutter, Unity, Vuforia en Blender'],
    ],
  },
  {
    id: 'tismrover',
    naam: 'Tismrover',
    vertrek: 'steen',
    gevel: 'tismrover',
    gat: [1.48, 2.41, 0.42],
    mozaiek: 'rover',
    mozaiekAlt: 'Mozaïek van de rover met zijn breadboard, draadjes en vlaggetje',
    zin: 'Een rover die zijn metingen live doorstuurt',
    lead: 'We bouwden een bestaande rover om. Terwijl hij rondrijdt, volg je op een dashboard de temperatuur, de luchtdruk en het licht.',
    feiten: [
      ['Wat ik deed', 'Camera, sensoren en verslag'],
      ['Samen met', 'Mijn projectgroep'],
      ['Vak', 'IoT Essentials, 2024–2025'],
      ['Gemaakt met', 'Orange Pi, ESP32 en OpenCV'],
    ],
  },
  {
    id: 'feest-op-tafel',
    naam: 'Feest op Tafel',
    vertrek: 'groen',
    gevel: 'feest',
    gat: [1.5, 2.75, 0.28],
    mozaiek: 'feest',
    mozaiekAlt: 'Mozaïek van een stuk tiramisu op een wit bord',
    zin: 'Een webapp voor desserts en catering',
    lead: 'Een webapp waarmee een dessertzaak haar assortiment, bestellingen en cateringaanvragen op één plaats beheert.',
    feiten: [
      ['Wat ik deed', 'Databank, formulieren en overzichten'],
      ['Mijn rol', 'Scrummaster, ik volgde de planning op'],
      ['Wanneer', '2025–2026'],
      ['Voor wie', 'Een echte klant'],
    ],
  },
  {
    id: 'kvv-rauw',
    naam: 'KVV Rauw',
    vertrek: 'oker',
    gevel: 'kvv',
    gat: [1.6, 2.27, 0.28],
    mozaiek: 'kvv',
    mozaiekAlt: 'Mozaïek van een zwart-witte voetbal op een okergele achtergrond',
    zin: 'Een ontwerp voor een voetbalclub',
    lead: 'Deze voetbalclub hield een deel van de administratie op papier en in Excel bij. Wij ontwierpen één toepassing voor spelers, ouders en trainers.',
    feiten: [
      ['Wat ik deed', 'Datamodel, use cases en schermen'],
      ['Samen met', 'Mijn projectgroep'],
      ['Wanneer', '2025–2026'],
      ['Opgeleverd', 'Een analyse- en ontwerprapport'],
    ],
  },
]
export const zoekProject = (id) => PROJECTEN.find((p) => p.id === id)
export function buren(id) {
  const i = PROJECTEN.findIndex(p => p.id === id)
  const n = PROJECTEN.length
  return { nummer: i + 1, totaal: n, vorige: PROJECTEN[(i + n - 1) % n], volgende: PROJECTEN[(i + 1) % n] }
}
