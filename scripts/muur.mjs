// De muur van bezoekers. Bewaart alleen steentjes, nooit een foto. Een mozaïek hangt er meteen.
//   npm run muur               toont mijn beheerlinks en wat er op mijn computer hangt, met voorbeelden in muur/voorbeeld
//   npm run muur -- weg <id>   haalt een mozaïek weg op mijn computer
import { randomBytes } from 'node:crypto'
import { mkdirSync, readdirSync, readFileSync, renameSync, rmdirSync, rmSync, existsSync, writeFileSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { ontpak, hoeken, toeval, VELDEN } from '../src/mozaiek.js'
import { behandel, GROOTST, hash, ID, koppen } from './muurkern.mjs'

const MAP = resolve(process.env.MUUR_MAP || fileURLToPath(new URL('../muur', import.meta.url)))
const HANGT = join(MAP, 'hangt')
const plek = (id) => join(HANGT, `${id}.json`)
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
// Wie deze sleutel heeft, mag elk mozaïek weghalen. Netlify kent alleen de afdruk ervan (netlify/muur.mjs).
function beheersleutel() {
  const f = join(MAP, 'sleutel.txt')
  if (!existsSync(f)) { mkdirSync(MAP, { recursive: true }); writeFileSync(f, randomBytes(24).toString('hex')) }
  return readFileSync(f, 'utf8').trim()
}

const opslag = {
  ids: () => { maakKlaar(); return readdirSync(HANGT).map((f) => f.slice(0, -5)) },
  naam: (id) => opslag.lees(id).naam,
  lees: (id) => hangt(id) ? JSON.parse(readFileSync(plek(id), 'utf8')) : null,
  schrijf: (id, m) => writeFileSync(plek(id), JSON.stringify(m)),
  weg: (id) => rmSync(plek(id)),
}

const lees = (vraag) => new Promise((goed, fout) => {
  let t = ''
  vraag.setEncoding('utf8')
  vraag.on('data', (d) => { if (t.length <= GROOTST) t += d })
  vraag.on('end', () => goed(t))
  vraag.on('error', fout)
})

/** Beantwoordt /api/muur op mijn computer. Geeft false terug als het verzoek niet voor de muur is. */
export async function muurApi(vraag, antwoord) {
  const pad = vraag.url.split('?')[0]
  if (pad !== '/api/muur' && !pad.startsWith('/api/muur/')) return false
  const k = vraag.headers
  const uit = await behandel({ methode: vraag.method, pad, soort: k['content-type'], tekst: () => lees(vraag), sleutel: k['x-sleutel'], beheer: k['x-beheer'] }, opslag, hash(beheersleutel()))
  antwoord.writeHead(uit[0], koppen(uit))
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
    console.log('Met deze links mag je elk mozaïek weghalen. Geef ze aan niemand.')
    for (const [waar, site] of [['Online', 'https://kyancollier.be'], ['Op mijn computer', 'http://127.0.0.1:4174']]) console.log(`\n${waar}:\n${site}/atelier#beheer=${beheersleutel()}`)
    console.log(alles.length ? `\nAan de muur op mijn computer: ${alles.length}` : '\nOp mijn computer hangt nog niets.')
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
