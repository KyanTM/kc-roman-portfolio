// Legt een beeld in steentjes zoals een mozaïeklegger: in rijen die de vormen volgen.
// Werkt in Node (voor de vaste mozaïeken) en in een Web Worker (voor het atelier).

// Kleuren van marmer, kalksteen, leisteen en terracotta
export const STENEN = [
  '#f3ece0', '#e4d8c4', '#d0bfa3', '#b9a58a', '#9a8468', '#7b6650', '#5d4a39', '#3f3027', '#251b17', '#140f0e',
  '#c9b9a8', '#a79c92', '#7f7a75', '#5a5654', '#d9a94f', '#b98231', '#8f5f22', '#e9c98a', '#c9664a', '#a63d28',
  '#7c2418', '#521710', '#e0a58c', '#c58465', '#9f5f45', '#6f3f2c', '#34485c', '#5c7287', '#8799a6', '#b7c0c4',
  '#a87950', '#c49a6c', '#4d6a45', '#7d9163', '#2f4632', '#b4bd96',
].map((h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)))

export const VELDEN = 9 // x, y, hoek, breedte, hoogte, r, g, b, rij

export function toeval(zaad) {
  let a = zaad >>> 0
  return () => {
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

function vervaag(a, w, h, r) {
  const uit = new Float32Array(a.length)
  const tmp = new Float32Array(a.length)
  const veeg = (van, naar, n, m, stapN, stapM) => {
    for (let j = 0; j < m; j++) {
      let som = 0
      const p = (i) => van[Math.max(0, Math.min(n - 1, i)) * stapN + j * stapM]
      for (let i = -r; i <= r; i++) som += p(i)
      for (let i = 0; i < n; i++) {
        naar[i * stapN + j * stapM] = som / (2 * r + 1)
        som += p(i + r + 1) - p(i - r)
      }
    }
  }
  veeg(a, tmp, w, h, 1, w)
  veeg(tmp, uit, h, w, w, 1)
  return uit
}

// Exacte afstand tot de dichtstbijzijnde rand (Felzenszwalb en Huttenlocher)
function afstand(rand, w, h) {
  const INF = 1e9
  const n = Math.max(w, h)
  const f = new Float64Array(n), d = new Float64Array(n), v = new Int32Array(n), z = new Float64Array(n + 1)
  const g = new Float64Array(w * h)
  for (let i = 0; i < g.length; i++) g[i] = rand[i] ? 0 : INF
  const lijn = (n, lees, schrijf) => {
    for (let q = 0; q < n; q++) f[q] = lees(q)
    const snij = (q, k) => (f[q] + q * q - f[v[k]] - v[k] * v[k]) / (2 * q - 2 * v[k])
    let k = 0
    v[0] = 0; z[0] = -Infinity; z[1] = Infinity
    for (let q = 1; q < n; q++) {
      let s = snij(q, k)
      while (s <= z[k]) s = snij(q, --k)
      v[++k] = q; z[k] = s; z[k + 1] = Infinity
    }
    k = 0
    for (let q = 0; q < n; q++) {
      while (z[k + 1] < q) k++
      d[q] = (q - v[k]) ** 2 + f[v[k]]
    }
    for (let q = 0; q < n; q++) schrijf(q, d[q])
  }
  for (let x = 0; x < w; x++) lijn(h, (y) => g[y * w + x], (y, e) => { g[y * w + x] = e })
  for (let y = 0; y < h; y++) lijn(w, (x) => g[y * w + x], (x, e) => { g[y * w + x] = e })
  return Float32Array.from(g, Math.sqrt)
}

function zoekRanden(kleuren, w, h, deel, r) {
  const k = kleuren.map((c) => vervaag(vervaag(c, w, h, r), w, h, r))
  const m = new Float32Array(w * h)
  const richting = new Uint8Array(w * h)
  for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) {
    const i = y * w + x
    let gx = 0, gy = 0, best = -1
    for (const c of k) {
      const a = c[i + 1] - c[i - 1], b = c[i + w] - c[i - w], s = a * a + b * b
      if (s > best) { best = s; gx = a; gy = b }
    }
    m[i] = Math.sqrt(best)
    richting[i] = Math.round((Math.atan2(gy, gx) / Math.PI + 1) * 4) % 4
  }
  const stap = [1, w + 1, w, w - 1]
  const top = new Uint8Array(w * h)
  const lijst = []
  for (let i = w + 1; i < m.length - w - 1; i++) {
    const s = stap[richting[i]]
    if (m[i] >= m[i - s] && m[i] > m[i + s]) { top[i] = 1; lijst.push(m[i]) }
  }
  lijst.sort((a, b) => b - a)
  const hoog = Math.max(2.2, lijst[Math.floor(lijst.length * deel)] ?? 5)
  const laag = hoog * 0.45
  // Een zwakke rand telt alleen mee als die aan een sterke vastzit en lang genoeg is
  const uit = new Uint8Array(w * h), gezien = new Uint8Array(w * h)
  for (let i = 0; i < m.length; i++) {
    if (!top[i] || gezien[i] || m[i] < hoog) continue
    const groep = [i]
    gezien[i] = 1
    for (let n = 0; n < groep.length; n++) for (const s of [1, -1, w, -w, w + 1, w - 1, -w + 1, -w - 1]) {
      const j = groep[n] + s
      if (j > 0 && j < m.length && top[j] && !gezien[j] && m[j] >= laag) { gezien[j] = 1; groep.push(j) }
    }
    if (groep.length > 14 + r * 5) for (const j of groep) uit[j] = 1
  }
  return uit
}

/**
 * @param beeld {data, width, height} in RGBA. Doorzichtige pixels krijgen geen steentje.
 * @param opties steen: grootte in pixels. deel: hoeveel randen meetellen. mengsel: 0 is de kleur van het beeld, 1 is zuivere steen.
 *   fijn: Uint8Array met 255 waar kleinere steentjes komen. stap: krijgt de voortgang tussen 0 en 1.
 * @returns {w, h, n, steen}: per steentje VELDEN getallen
 */
export function legMozaiek(beeld, { steen = 7, deel = 0.12, fijn = null, mengsel = 0.62, zaad = 7, vaag = 2, stap } = {}) {
  const { data, width: w, height: h } = beeld
  const R = toeval(zaad)
  const laagje = (c) => { const a = new Float32Array(w * h); for (let i = 0; i < a.length; i++) a[i] = data[i * 4 + c]; return a }
  const kleur = [0, 1, 2].map(laagje)
  const alfa = laagje(3)
  const rand = zoekRanden([...kleur, alfa], w, h, deel, vaag)
  for (let x = 0; x < w; x++) rand[x] = rand[(h - 1) * w + x] = 1
  for (let y = 0; y < h; y++) rand[y * w] = rand[y * w + w - 1] = 1
  stap?.(0.2)
  const D = afstand(rand, w, h)
  const G = vervaag(D, w, h, 2)
  const bezet = new Uint8Array(w * h)
  const uit = []

  const veld = (x, y) => {
    const i = Math.max(1, Math.min(h - 2, y | 0)) * w + Math.max(1, Math.min(w - 2, x | 0))
    return Math.atan2(G[i + w] - G[i - w], G[i + 1] - G[i - 1])
  }
  const onder = (x, y, hoek, b, l, doe) => {
    const c = Math.cos(hoek), s = Math.sin(hoek), r = Math.ceil(Math.hypot(b, l) / 2)
    const y1 = Math.min(h - 1, y + r), x1 = Math.min(w - 1, x + r)
    for (let py = Math.max(0, Math.floor(y - r)); py <= y1; py++) for (let px = Math.max(0, Math.floor(x - r)); px <= x1; px++) {
      const u = (px - x) * c + (py - y) * s, v = (py - y) * c - (px - x) * s
      if (Math.abs(u) <= b / 2 && Math.abs(v) <= l / 2) doe(py * w + px)
    }
  }
  const leg = (x, y, hoek, b, l, overlap, rij) => {
    let n = 0, vol = 0, a = 0, r = 0, g = 0, bl = 0
    onder(x, y, hoek, b, l, (i) => { n++; vol += bezet[i]; a += alfa[i]; r += kleur[0][i]; g += kleur[1][i]; bl += kleur[2][i] })
    if (!n || vol / n > overlap || a / n < 140) return false
    onder(x, y, hoek, b, l, (i) => { bezet[i] = 1 })
    const k = [r / n, g / n, bl / n]
    let beste = STENEN[0], e = Infinity
    for (const st of STENEN) {
      const [dr, dg, db] = [st[0] - k[0], st[1] - k[1], st[2] - k[2]]
      // Een verschil in tint weegt zwaarder dan een verschil in licht: een grijze vlek wordt geen groene steen
      const d = 0.5 * dr * dr + 0.9 * dg * dg + 0.45 * db * db + 1.6 * ((dr - dg) ** 2 + (dg - db) ** 2)
      if (d < e) { e = d; beste = st }
    }
    const licht = 1 + (R() - 0.5) * 0.17
    const c = k.map((v, j) => Math.max(0, Math.min(255, (v * (1 - mengsel) + beste[j] * mengsel) * licht + (R() - 0.5) * 6)))
    uit.push(x, y, hoek + (R() - 0.5) * 0.1, b * (0.8 + R() * 0.09), l * (0.8 + R() * 0.09), ...c, rij)
    return true
  }

  // 1. Rijen langs de vormen, te beginnen bij de randen. De fijne zones komen eerst.
  for (const maat of fijn ? [0.62, 1] : [1]) {
    const s = steen * maat
    const inZone = (i) => !fijn || fijn[i] > 127 === maat < 1
    const rijen = []
    for (let i = 0; i < D.length; i++) {
      if (!inZone(i)) continue
      const q = D[i] / s, rij = Math.floor(q)
      if (Math.abs(q - rij - 0.5) < 0.6 / s) (rijen[rij] ??= []).push(i)
    }
    for (let rij = 0; rij < rijen.length; rij++) for (const begin of rijen[rij] ?? []) {
      if (bezet[begin]) continue
      for (const kant of [1, -1]) {
        let x = begin % w, y = (begin / w) | 0
        if (kant < 0) { const t = veld(x, y) + Math.PI / 2; x -= Math.cos(t) * s; y -= Math.sin(t) * s }
        for (let n = 0; n < 4000; n++) {
          if (x < 0 || y < 0 || x >= w || y >= h) break
          const i = (y | 0) * w + (x | 0)
          const fout = (rij + 0.5) * s - D[i]
          if (!inZone(i) || Math.abs(fout) > s * 0.45) break
          const hoek = veld(x, y)
          x += Math.cos(hoek) * fout * 0.7
          y += Math.sin(hoek) * fout * 0.7
          const l = s * (0.86 + R() * 0.3)
          if (!leg(x, y, hoek, s, l, 0.12, rij)) break
          const t = hoek + (Math.PI / 2) * kant
          x += Math.cos(t) * (l + s) / 2
          y += Math.sin(t) * (l + s) / 2
        }
      }
    }
    stap?.(maat < 1 ? 0.45 : 0.65)
  }

  // 2. Gaten opvullen met steeds kleinere stukjes
  for (const [maat, overlap, rooster] of [[0.86, 0.12, 0.3], [0.62, 0.1, 0.25], [0.42, 0.08, 0.2]]) {
    const g = Math.max(1, steen * rooster)
    for (let y = g / 2; y < h; y += g) for (let x = g / 2; x < w; x += g) {
      const i = (y | 0) * w + (x | 0)
      if (bezet[i]) continue
      const s = steen * maat * (fijn && fijn[i] > 127 ? 0.62 : 1)
      const hoek = veld(x, y)
      for (const draai of [0, 0.5, -0.5]) if (leg(x, y, hoek + draai, s, s, overlap, Math.round(D[i] / steen))) break
    }
    stap?.(1 - maat * 0.35)
  }
  return { w, h, n: uit.length / VELDEN, steen: Float32Array.from(uit) }
}

// Formaat van een mozaïek op de muur van bezoekers
export const MUUR = { w: 420, h: 560, max: 9000 }

// 10 bytes per steentje: x en y (16 bit), hoek, breedte, hoogte, r, g, b (8 bit)
export function pak(m) {
  const v = new DataView(new ArrayBuffer(8 + m.n * 10))
  v.setUint16(0, m.w, true); v.setUint16(2, m.h, true); v.setUint32(4, m.n, true)
  for (let i = 0; i < m.n; i++) {
    const [x, y, hoek, b, l, r, g, bl] = m.steen.subarray(i * VELDEN, i * VELDEN + 8)
    const o = 8 + i * 10
    v.setUint16(o, Math.max(0, x / m.w) * 65535, true); v.setUint16(o + 2, Math.max(0, y / m.h) * 65535, true)
    v.setUint8(o + 4, (((hoek / Math.PI) % 1) + 1) % 1 * 255)
    v.setUint8(o + 5, Math.min(255, b * 10)); v.setUint8(o + 6, Math.min(255, l * 10))
    v.setUint8(o + 7, r); v.setUint8(o + 8, g); v.setUint8(o + 9, bl)
  }
  return v.buffer
}
export function ontpak(buffer) {
  const v = new DataView(buffer)
  const w = v.getUint16(0, true), h = v.getUint16(2, true), n = v.getUint32(4, true)
  const steen = new Float32Array(n * VELDEN)
  for (let i = 0; i < n; i++) {
    const o = 8 + i * 10, u = (j) => v.getUint8(o + j)
    steen.set([v.getUint16(o, true) / 65535 * w, v.getUint16(o + 2, true) / 65535 * h, u(4) / 255 * Math.PI, u(5) / 10, u(6) / 10, u(7), u(8), u(9), 0], i * VELDEN)
  }
  return { w, h, n, steen }
}

// De vier hoeken van een steentje. Elke steen is een beetje anders gekapt.
export function hoeken(m, i, R) {
  const [x, y, hoek, b, l] = m.steen.subarray(i * VELDEN, i * VELDEN + 5)
  const c = Math.cos(hoek), s = Math.sin(hoek)
  return [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, e]) => {
    const u = (a * b / 2) * (1 + (R() - 0.5) * 0.2), v = (e * l / 2) * (1 + (R() - 0.5) * 0.2)
    return [x + u * c - v * s, y + u * s + v * c]
  })
}

export function tekenMozaiek(ctx, m, schaal = 1, voeg = '#2a1f1a', van = 0, tot = m.n) {
  const R = toeval(3 + van)
  if (voeg && !van) { ctx.fillStyle = voeg; ctx.fillRect(0, 0, m.w * schaal, m.h * schaal) }
  for (let i = van; i < tot; i++) {
    const [r, g, b] = m.steen.subarray(i * VELDEN + 5, i * VELDEN + 8)
    ctx.fillStyle = `rgb(${r | 0},${g | 0},${b | 0})`
    ctx.beginPath()
    hoeken(m, i, R).forEach(([x, y], n) => ctx[n ? 'lineTo' : 'moveTo'](x * schaal, y * schaal))
    ctx.fill()
  }
}
