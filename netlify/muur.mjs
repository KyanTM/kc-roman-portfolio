// De muur van bezoekers bij Netlify. De mozaïeken staan in Netlify Blobs, los van de site, en blijven dus hangen als ik iets nieuws online zet.
import { getStore } from '@netlify/blobs'
import { behandel, koppen, publiekeVelden } from '../scripts/muurkern.mjs'

// Afdruk van mijn beheersleutel. De sleutel zelf staat alleen op mijn computer en is hier niet uit af te leiden.
const BEHEERSLOT = 'bc5479e52e57ca23ea743c85087c1bf424e8170a37103351b1b5c19c2132aafa'

export default async (vraag, context) => {
  // Een proefversie krijgt een eigen muur
  const opslagnaam = context.deploy.context === 'production' ? 'muur' : 'muur-proef'
  const b = getStore({ name: opslagnaam, consistency: 'strong' })
  const opslag = {
    ids: async () => (await b.list()).blobs.map((x) => x.key),
    velden: async (id) => (await b.getMetadata(id))?.metadata,
    lees: (id) => b.get(id, { type: 'json' }),
    schrijf: (id, m) => b.setJSON(id, m, { metadata: publiekeVelden(m) }),
    weg: (id) => b.delete(id),
  }
  const k = vraag.headers
  const uit = await behandel({ methode: vraag.method, pad: new URL(vraag.url).pathname, soort: k.get('content-type'), tekst: () => vraag.text(), sleutel: k.get('x-sleutel'), beheer: k.get('x-beheer') }, opslag, BEHEERSLOT)
  return new Response(JSON.stringify(uit[1]), { status: uit[0], headers: koppen(uit) })
}
