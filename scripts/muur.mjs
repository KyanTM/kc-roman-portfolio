// De muur van bezoekers. Bewaart alleen steentjes, nooit een foto. Een mozaïek hangt er meteen.
//   npm run muur               toont mijn beheerlink en wat er hangt, met voorbeelden in muur/voorbeeld
//   npm run muur -- weg <id>   haalt een mozaïek weg
import { createHash, randomBytes, timingSafeEqual } from 'node:crypto'
import { mkdirSync, readdirSync, readFileSync, renameSync, rmdirSync, rmSync, existsSync, writeFileSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { MUUR, ontpak, hoeken, toeval, VELDEN } from '../src/mozaiek.js'

const MAP = resolve(process.env.MUUR_MAP || fileURLToPath(new URL('../muur', import.meta.url)))
const ID = /^[0-9a-f]{20}$/
const GROOTST = 170_000 // tekens in een verzoek
const PER_UUR = 5
const VOL = 1000
const bezoek = new Map()

const HANGT = join(MAP, 'hangt')
const plek = (id) => join(HANGT, `${id}.json`)
const hash = (s) => createHash('sha256').update(String(s)).digest('hex')
const gelijk = (a, b) => timingSafeEqual(Buffer.from(hash(a)), Buffer.from(hash(b)))
const hangt = (id) => ID.test(id) && existsSync(plek(id))

function maakKlaar() {
  mkdirSync(HANGT, { recursive: true })
  // Vroeger wachtte een mozaïek eerst op goedkeuring
  for (const oud of ['wacht', 'goed']) {
    if (!existsSync(join(MAP, oud))) continue
    for (const f of readdirSync(join(MAP, oud))) renameSync(join(MAP, oud, f), join(HANGT, f))
    rmdirSync(join(MAP, oud))
  }
}
function lijst() {
  maakKlaar()
  return readdirSync(HANGT).filter((f) => ID.test(f.slice(0, -5))).map((f) => JSON.parse(readFileSync(join(HANGT, f), 'utf8'))).sort((a, b) => b.tijd - a.tijd)
}
// Wie deze sleutel heeft, mag elk mozaïek weghalen. Online komt ze uit MUUR_SLEUTEL, anders uit de map muur.
function beheersleutel() {
  if (process.env.MUUR_SLEUTEL) return process.env.MUUR_SLEUTEL
  const f = join(MAP, 'sleutel.txt')
  if (!existsSync(f)) { mkdirSync(MAP, { recursive: true }); writeFileSync(f, randomBytes(24).toString('hex')) }
  return readFileSync(f, 'utf8').trim()
}

function keur({ naam, akkoord, steentjes }) {
  if (akkoord !== true) return 'Er is nog geen toestemming gegeven.'
  if (typeof steentjes !== 'string') return 'Er zit geen mozaïek bij.'
  const b = Buffer.from(steentjes, 'base64')
  const n = b.length > 8 ? b.readUInt32LE(4) : 0
  if (b.length !== 8 + n * 10 || b.readUInt16LE(0) !== MUUR.w || b.readUInt16LE(2) !== MUUR.h || n < 300 || n > MUUR.max) return 'Dit mozaïek klopt niet.'
  if (typeof naam !== 'string') return 'De naam klopt niet.'
}

const lees = (vraag) => new Promise((goed, fout) => {
  let t = ''
  vraag.setEncoding('utf8')
  vraag.on('data', (d) => {
    if (t.length > GROOTST) return
    t += d
    if (t.length > GROOTST) fout(new Error('te groot'))
  })
  vraag.on('end', () => { try { goed(JSON.parse(t) ?? {}) } catch (e) { fout(e) } })
  vraag.on('error', fout)
})

async function hangOp(vraag) {
  if (!vraag.headers['content-type']?.startsWith('application/json')) return [415, { fout: 'Dit formaat kan ik niet lezen.' }]
  const wie = vraag.socket.remoteAddress, nu = Date.now()
  const keren = (bezoek.get(wie) ?? []).filter((t) => nu - t < 3_600_000)
  if (keren.length >= PER_UUR) return [429, { fout: 'Je hing net al enkele mozaïeken op. Probeer het over een uur opnieuw.' }]
  if (lijst().length >= VOL) return [503, { fout: 'De muur hangt vol. Bewaar je mozaïek als afbeelding.' }]
  let d
  try { d = await lees(vraag) } catch { return [400, { fout: 'Het mozaïek kwam niet goed aan. Probeer het opnieuw.' }] }
  const fout = keur(d)
  if (fout) return [400, { fout }]
  bezoek.set(wie, [...keren, nu])
  const id = randomBytes(10).toString('hex'), sleutel = randomBytes(24).toString('hex')
  const naam = d.naam.replace(/\p{C}/gu, '').trim().slice(0, 20)
  writeFileSync(plek(id), JSON.stringify({ id, naam, tijd: nu, slot: hash(sleutel), steentjes: d.steentjes }))
  return [201, { id, sleutel }]
}

function haalWeg(id, { 'x-sleutel': sleutel = '', 'x-beheer': beheer = '' }) {
  if (!hangt(id)) return [200, {}]
  const eigen = JSON.parse(readFileSync(plek(id), 'utf8')).slot === hash(sleutel)
  if (!eigen && !gelijk(beheer, beheersleutel())) return [403, { fout: 'Je kan alleen je eigen mozaïek weghalen.' }]
  rmSync(plek(id))
  return [200, {}]
}

/** Beantwoordt /api/muur. Geeft false terug als het verzoek niet voor de muur is. */
export async function muurApi(vraag, antwoord) {
  const pad = vraag.url.split('?')[0]
  if (pad !== '/api/muur' && !pad.startsWith('/api/muur/')) return false
  const id = pad.slice('/api/muur/'.length)
  let uit = [405, { fout: 'Dat kan hier niet.' }]
  try {
    if (!id && vraag.method === 'GET') uit = [200, lijst().slice(0, 60).map(({ id, naam, steentjes }) => ({ id, naam, steentjes }))]
    if (!id && vraag.method === 'POST') uit = await hangOp(vraag)
    if (id && vraag.method === 'GET') uit = [200, { hangt: hangt(id) }]
    if (id && vraag.method === 'DELETE') uit = haalWeg(id, vraag.headers)
  } catch (e) {
    console.error(e)
    uit = [500, { fout: 'Er ging iets mis op de site. Probeer het later opnieuw.' }]
  }
  antwoord.writeHead(uit[0], { 'content-type': 'application/json', 'cache-control': 'no-store', 'x-content-type-options': 'nosniff' })
  antwoord.end(JSON.stringify(uit[1]))
  return true
}

async function voorbeeld({ id, steentjes }) {
  const { default: sharp } = await import('sharp')
  const b = Buffer.from(steentjes, 'base64')
  const m = ontpak(b.buffer.slice(b.byteOffset, b.byteOffset + b.length)), R = toeval(3)
  let svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${m.w}" height="${m.h}"><rect width="100%" height="100%" fill="#33261f"/>`
  for (let i = 0; i < m.n; i++) svg += `<path d="M${hoeken(m, i, R).map((p) => p.map((v) => v.toFixed(1)).join(' ')).join('L')}Z" fill="rgb(${m.steen.subarray(i * VELDEN + 5, i * VELDEN + 8).join(',')})"/>`
  mkdirSync(join(MAP, 'voorbeeld'), { recursive: true })
  const uit = join(MAP, 'voorbeeld', `${id}.png`)
  await sharp(Buffer.from(svg + '</svg>'), { unlimited: true }).png().toFile(uit)
  return uit
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const [, , doe, id] = process.argv
  if (!doe) {
    const alles = lijst()
    console.log(`Met deze link mag je elk mozaïek weghalen. Geef ze aan niemand:\n${process.env.MUUR_SITE || 'http://127.0.0.1:4174'}/atelier#beheer=${beheersleutel()}`)
    console.log(alles.length ? `\nAan de muur: ${alles.length}` : '\nEr hangt nog niets.')
    for (const m of alles) console.log(`\n${m.id}  ${m.naam || '(geen naam)'}  ${new Date(m.tijd).toLocaleString('nl-BE')}\n  ${await voorbeeld(m)}`)
  } else if (doe === 'weg' && hangt(id ?? '')) {
    rmSync(plek(id))
    rmSync(join(MAP, 'voorbeeld', `${id}.png`), { force: true })
    console.log('Het mozaïek is weg.')
  } else {
    console.error('Dit mozaïek vind ik niet. Gebruik: npm run muur -- weg <id>')
    process.exit(1)
  }
}
