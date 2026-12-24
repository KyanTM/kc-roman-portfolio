// Toont de gebouwde site en bewaart de muur van bezoekers: npm run preview [poort]
import { createServer } from 'node:http'
import { createReadStream, existsSync, statSync } from 'node:fs'
import { extname, join, resolve, sep } from 'node:path'
import { fileURLToPath } from 'node:url'
import { muurApi } from './muur.mjs'
import { inTaal, taalVan } from '../src/adres.js'

const MAP = resolve(fileURLToPath(new URL('../dist/client', import.meta.url)))
const POORT = Number(process.argv[2] || 4174)
const SOORT = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.woff2': 'font/woff2', '.pdf': 'application/pdf', '.glb': 'model/gltf-binary', '.json': 'application/json' }

createServer(async (vraag, antwoord) => {
  if (await muurApi(vraag, antwoord)) return
  let pad
  try { pad = decodeURIComponent(new URL(vraag.url, 'http://x').pathname) } catch { pad = '/404' }
  let doel = resolve(join(MAP, pad)), status = 200
  if (doel !== MAP && !doel.startsWith(MAP + sep)) doel = MAP
  if (existsSync(doel) && statSync(doel).isDirectory()) doel = join(doel, 'index.html')
  if (!existsSync(doel)) { doel = join(MAP, inTaal(taalVan(pad), '/404'), 'index.html'); status = 404 }
  antwoord.writeHead(status, { 'content-type': SOORT[extname(doel)] ?? 'application/octet-stream', 'cache-control': pad.startsWith('/assets/') ? 'max-age=31536000, immutable' : 'no-cache' })
  createReadStream(doel).pipe(antwoord)
}).listen(POORT, '127.0.0.1', () => console.log(`De poort staat open op http://127.0.0.1:${POORT}`))
