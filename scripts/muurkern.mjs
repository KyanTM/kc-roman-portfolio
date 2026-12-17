// De regels van de muur van bezoekers. Dezelfde code draait op mijn computer (muur.mjs) en bij Netlify (netlify/functions).
// Een opslag heeft: ids(), naam(id), lees(id), schrijf(id, mozaiek) en weg(id).
import { createHash, randomBytes, timingSafeEqual } from 'node:crypto'
import { MUUR } from '../src/mozaiek.js'

export const ID = /^[0-9a-f]{20}$/
export const GROOTST = 170_000 // tekens in een verzoek
const VOL = 1000
const TOON = 60

export const hash = (s) => createHash('sha256').update(String(s)).digest('hex')
const past = (sleutel, slot) => timingSafeEqual(Buffer.from(hash(sleutel)), Buffer.from(slot))
// Een id begint met het tijdstip, zodat de nieuwste altijd vooraan staan
const maakId = () => Date.now().toString(16).padStart(11, '0') + randomBytes(5).toString('hex').slice(1)
const nieuwste = async (opslag) => (await opslag.ids()).filter((id) => ID.test(id)).sort().reverse()

function keur({ naam, akkoord, steentjes }) {
  if (akkoord !== true) return 'Er is nog geen toestemming gegeven.'
  if (typeof steentjes !== 'string') return 'Er zit geen mozaïek bij.'
  const b = Buffer.from(steentjes, 'base64')
  const n = b.length > 8 ? b.readUInt32LE(4) : 0
  if (b.length !== 8 + n * 10 || b.readUInt16LE(0) !== MUUR.w || b.readUInt16LE(2) !== MUUR.h || n < 300 || n > MUUR.max) return 'Dit mozaïek klopt niet.'
  if (typeof naam !== 'string') return 'De naam klopt niet.'
}

async function hangOp({ soort, tekst }, opslag) {
  if (!soort?.startsWith('application/json')) return [415, { fout: 'Dit formaat kan ik niet lezen.' }]
  let d
  try {
    const t = await tekst()
    if (t.length > GROOTST) throw new Error('te groot')
    d = JSON.parse(t) ?? {}
  } catch { return [400, { fout: 'Het mozaïek kwam niet goed aan. Probeer het opnieuw.' }] }
  const fout = keur(d)
  if (fout) return [400, { fout }]
  if ((await opslag.ids()).length >= VOL) return [503, { fout: 'De muur hangt vol. Bewaar je mozaïek als afbeelding.' }]
  const id = maakId(), sleutel = randomBytes(24).toString('hex')
  const naam = d.naam.replace(/\p{C}/gu, '').trim().slice(0, 20)
  await opslag.schrijf(id, { id, naam, tijd: Date.now(), slot: hash(sleutel), steentjes: d.steentjes })
  return [201, { id, sleutel }]
}

async function haalWeg(id, { sleutel, beheer }, opslag, beheerslot) {
  const m = await opslag.lees(id)
  if (!m) return [200, {}]
  if (!past(sleutel ?? '', m.slot) && !past(beheer ?? '', beheerslot)) return [403, { fout: 'Je kan alleen je eigen mozaïek weghalen.' }]
  await opslag.weg(id)
  return [200, {}]
}

/** Geeft [status, inhoud] terug voor een verzoek aan /api/muur of /api/muur/<id>. */
export async function behandel(vraag, opslag, beheerslot) {
  const { methode, pad } = vraag
  const id = pad.slice('/api/muur/'.length)
  try {
    if (id && !ID.test(id)) return [404, { fout: 'Dit mozaïek bestaat niet.' }]
    if (!id && methode === 'GET') return [200, await Promise.all((await nieuwste(opslag)).slice(0, TOON).map(async (id) => ({ id, naam: await opslag.naam(id) })))]
    if (!id && methode === 'POST') return await hangOp(vraag, opslag)
    if (id && methode === 'GET') {
      const m = await opslag.lees(id)
      return [200, m ? { hangt: true, steentjes: m.steentjes } : { hangt: false }]
    }
    if (id && methode === 'DELETE') return await haalWeg(id, vraag, opslag, beheerslot)
    return [405, { fout: 'Dat kan hier niet.' }]
  } catch (e) {
    console.error(e)
    return [500, { fout: 'Er ging iets mis op de site. Probeer het later opnieuw.' }]
  }
}

// Een portret verandert nooit, dus de browser mag het even bewaren. De lijst niet.
export const koppen = ([status, d]) => ({
  'content-type': 'application/json',
  'cache-control': status === 200 && d.steentjes ? 'private, max-age=3600' : 'no-store',
  'x-content-type-options': 'nosniff',
})
