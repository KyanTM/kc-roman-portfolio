// Legt de vaste mozaïeken. Per mozaïek: een beeld voor de HTML en de steentjes zelf voor de animatie.
// npm run mozaieken -- [naam]
import sharp from 'sharp'
import { writeFileSync, mkdirSync, existsSync } from 'node:fs'
import { legMozaiek, hoeken, toeval, VELDEN } from '../src/mozaiek.js'

const LIJST = {
  kyan: { steen: 8.5, deel: 0.1, vaag: 2, breed: 1200 },
  hond: { steen: 9, deel: 0.3, vaag: 2, breed: 1100 },
  rover: { steen: 8, deel: 0.12, vaag: 2, breed: 1100 },
  artrium: { steen: 7, deel: 0.3, vaag: 1, breed: 1100 },
  feest: { steen: 8, deel: 0.1, vaag: 2, breed: 1100 },
  kvv: { steen: 8, deel: 0.12, vaag: 1, breed: 1100 },
  logo: { steen: 8, deel: 0.5, vaag: 1, breed: 900 },
  'rand-rood': { steen: 8, deel: 0.5, vaag: 1, breed: 1800 },
  'rand-zwart': { steen: 8, deel: 0.5, vaag: 1, breed: 1800 },
}
const BRON = new URL('../bron/beelden/', import.meta.url).pathname.replace(/^\/(\w:)/, '$1')
const UIT = new URL('../public/mozaiek/', import.meta.url).pathname.replace(/^\/(\w:)/, '$1')
mkdirSync(UIT, { recursive: true })

const rauw = async (pad, kanalen) => {
  const { data, info } = await sharp(pad).ensureAlpha().raw().toBuffer({ resolveWithObject: true })
  if (kanalen === 1) return Uint8Array.from({ length: info.width * info.height }, (_, i) => data[i * 4])
  return { data, width: info.width, height: info.height }
}

await sharp(`${BRON}../logo.svg`, { density: 60 }).resize(800, 800).flatten({ background: '#ece2d0' }).png().toFile(`${BRON}logo.png`)

for (const [naam, { breed, ...opties }] of Object.entries(LIJST)) {
  if (process.argv[2] && process.argv[2] !== naam) continue
  if (!existsSync(`${BRON}${naam}.png`)) { console.log(naam, 'geen bronbeeld'); continue }
  const beeld = await rauw(`${BRON}${naam}.png`)
  if (existsSync(`${BRON}${naam}-fijn.png`)) opties.fijn = await rauw(`${BRON}${naam}-fijn.png`, 1)
  const t = performance.now()
  const m = legMozaiek(beeld, opties)
  const duur = performance.now() - t
  const R = toeval(3)
  const s = breed / m.w
  let svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${breed}" height="${Math.round(m.h * s)}" viewBox="0 0 ${m.w} ${m.h}"><defs><linearGradient id="g" x2="1" y2="1"><stop stop-color="#fff" stop-opacity=".2"/><stop offset=".5" stop-opacity="0" stop-color="#fff"/><stop offset="1" stop-opacity=".22"/></linearGradient></defs><rect width="100%" height="100%" fill="#33261f"/>`
  for (let i = 0; i < m.n; i++) {
    const [r, g, b] = m.steen.subarray(i * VELDEN + 5, i * VELDEN + 8)
    const d = 'M' + hoeken(m, i, R).map((p) => p.map((v) => v.toFixed(1)).join(' ')).join('L') + 'Z'
    svg += `<path d="${d}" fill="rgb(${r | 0},${g | 0},${b | 0})"/><path d="${d}" fill="url(#g)"/>`
  }
  await sharp(Buffer.from(svg + '</svg>'), { unlimited: true }).webp({ quality: 80 }).toFile(`${UIT}${naam}.webp`)
  // 10 bytes per steentje: x en y (16 bit), hoek, breedte, hoogte, r, g, b (8 bit)
  const kop = 8
  const buf = new ArrayBuffer(kop + m.n * 10)
  const v = new DataView(buf)
  v.setUint16(0, m.w, true); v.setUint16(2, m.h, true); v.setUint32(4, m.n, true)
  for (let i = 0; i < m.n; i++) {
    const [x, y, hoek, b, l, r, g, bl] = m.steen.subarray(i * VELDEN, i * VELDEN + 8)
    const o = kop + i * 10
    v.setUint16(o, Math.max(0, x / m.w) * 65535, true); v.setUint16(o + 2, Math.max(0, y / m.h) * 65535, true)
    v.setUint8(o + 4, (((hoek / Math.PI) % 1) + 1) % 1 * 255)
    v.setUint8(o + 5, Math.min(255, b * 10)); v.setUint8(o + 6, Math.min(255, l * 10))
    v.setUint8(o + 7, r); v.setUint8(o + 8, g); v.setUint8(o + 9, bl)
  }
  writeFileSync(`${UIT}${naam}.bin`, Buffer.from(buf))
  console.log(naam, m.w + 'x' + m.h, m.n, 'steentjes', Math.round(duur), 'ms', Math.round(buf.byteLength / 1024), 'kB')
}
