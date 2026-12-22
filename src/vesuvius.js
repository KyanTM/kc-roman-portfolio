// De as op het hondenmozaïek. Een hoogtekaart houdt bij hoeveel as er waar ligt, WebGL tekent ze.
// Alle plaatsen zijn in breedtes van het mozaïek: x gaat van 0 tot 1, y van 0 tot `hoog`.
import { toeval } from './mozaiek'

const RAND = 0.07 // zoveel as ligt er rondom naast het mozaïek
const CELLEN = 150 // vakjes van de hoogtekaart per breedte
const BORSTEL = 0.085
const KLAAR = 0.88 // dan valt de rest vanzelf weg
const STENEN = 230
const STOF = 140
const GETALLEN = 7 // x, y, grootte, draai, tint, dekking, soort

const RUIS = `
float punt(vec2 p){ p = fract(p*vec2(123.34,456.21)); p += dot(p,p+45.32); return fract(p.x*p.y); }
float ruis(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f);
  return mix(mix(punt(i),punt(i+vec2(1,0)),f.x), mix(punt(i+vec2(0,1)),punt(i+vec2(1,1)),f.x), f.y); }`

const VLAK = `#version 300 es
in vec2 hoek; out vec2 vPlek;
uniform float hoog;
void main(){
  vPlek = hoek*vec2(1.+2.*${RAND}, hoog+2.*${RAND}) - ${RAND};
  gl_Position = vec4(hoek*vec2(2.,-2.)+vec2(-1.,1.),0.,1.);
}`
const AS = `#version 300 es
precision highp float;
in vec2 vPlek; out vec4 uit;
uniform sampler2D kaart; uniform float hoog; uniform float water; uniform vec2 bron;
uniform vec3 licht; uniform vec3 donker; uniform vec3 puim; uniform vec3 glans;
${RUIS}
float dikte(vec2 p){ return texture(kaart, (p+${RAND})/vec2(1.+2.*${RAND}, hoog+2.*${RAND})).r; }
float keien(vec2 p){ vec2 i = floor(p), f = fract(p); float d = 1.;
  for(int y=-1;y<=1;y++) for(int x=-1;x<=1;x++){ vec2 o = vec2(x,y), q = i+o;
    d = min(d, length(o+vec2(punt(q),punt(q+7.3))*.8-f)); }
  return 1.-d; }
// Onderaan liggen steentjes puim, daarboven fijne as, zoals in Pompeii
float relief(vec2 p, float h){
  float fijn = ruis(p*21.)*.55+ruis(p*57.+3.)*.3+ruis(p*131.+8.)*.15;
  return mix(keien(p*58.)*1.15, fijn, smoothstep(.3,.75,h));
}
// Het gemiddelde van vier punten, zodat je de vakjes van de kaart niet ziet
float zacht(vec2 p){ const float s = .5/${CELLEN.toFixed(1)};
  return (dikte(p+vec2(-s,-s))+dikte(p+vec2(s,-s))+dikte(p+vec2(-s,s))+dikte(p+vec2(s,s)))*.25; }
float top(vec2 p){ float h = zacht(p); return h + relief(p,h)*.25*smoothstep(0.,.25,h); }
void main(){
  vec2 p = vPlek;
  float h = dikte(p), t = top(p), e = .0022;
  float dek = smoothstep(.1,.2,t);
  vec3 n = normalize(vec3(t-top(p+vec2(e,0.)), t-top(p+vec2(0.,e)), .036));
  float zon = max(0., dot(n, normalize(vec3(-.6,-.62,.62))));
  float laag = smoothstep(.2,.8,h);
  vec3 k = mix(mix(donker, puim, keien(p*58.)*.75), mix(donker,licht,.55+.45*ruis(p*5.)), laag);
  k *= .46+zon*.84;
  k *= .95+.1*punt(floor(gl_FragCoord.xy));
  // De as werpt een schaduw op het vrije stuk
  float schaduw = 0.;
  for(int i=1;i<=4;i++) schaduw += max(0., zacht(p-vec2(.0065)*float(i))-.12);
  schaduw = min(.62, schaduw*.3);
  // Een vrijgemaakt mozaïek blijft stoffig tot het water erover loopt
  float binnen = step(0.,p.x)*step(p.x,1.)*step(0.,p.y)*step(p.y,hoog);
  float ver = distance(p,bron)+(ruis(p*7.)-.5)*.13, voor = water*2.1-.1;
  float nat = smoothstep(voor,voor-.07,ver);
  float golf = (exp(-pow((ver-voor+.02)*24.,2.))+.45*exp(-pow((ver-voor+.11)*30.,2.)))*step(.001,water);
  float film = .34*(1.-nat)*binnen*(.75+.5*ruis(p*13.));
  vec4 grond = vec4(licht*film, film);
  grond = vec4(grond.rgb*(1.-schaduw), grond.a+schaduw*(1.-grond.a));
  grond.rgb += glans*golf*binnen*(.3+.6*ruis(p*vec2(46.,38.)+water*5.));
  uit = mix(grond, vec4(k,1.), dek);
}`
const LOS = `#version 300 es
in vec2 plek; in float groot; in float draai; in float tint; in float dekking; in float soort;
uniform float hoog; uniform float schaal;
out float vDraai; out float vTint; out float vDekking; out float vSoort;
void main(){
  vec2 q = (plek+${RAND})/vec2(1.+2.*${RAND}, hoog+2.*${RAND});
  gl_Position = vec4(q*vec2(2.,-2.)+vec2(-1.,1.),0.,1.);
  gl_PointSize = groot*schaal;
  vDraai = draai; vTint = tint; vDekking = dekking; vSoort = soort;
}`
const KORREL = `#version 300 es
precision highp float;
in float vDraai; in float vTint; in float vDekking; in float vSoort; out vec4 uit;
uniform vec3 licht; uniform vec3 donker; uniform vec3 puim;
${RUIS}
void main(){
  vec2 p = (gl_PointCoord*2.-1.)*1.55;
  if(vSoort > .5){
    float a = pow(max(0.,1.-length(p)/1.5),1.6)*(.45+.9*ruis(p*2.+vTint*40.))*vDekking*.24;
    uit = vec4(licht*a,a); return;
  }
  float c = cos(vDraai), s = sin(vDraai);
  vec2 q = mat2(c,-s,s,c)*p; float a = atan(q.y,q.x);
  float r = .84+.1*sin(a*2.+vTint*9.)+.07*sin(a*3.+vTint*23.)+.03*sin(a*7.+vTint*5.);
  float d = length(p)/r;
  float schaduw = .55*smoothstep(1.15,.5,length(p-vec2(.38,.42))/r);
  float gat = smoothstep(.62,.8,ruis(q*5.5+vTint*60.));
  vec3 n = normalize(vec3(p/r+(ruis(q*4.+vTint*30.)-.5)*.5, sqrt(max(.05,1.-d*d))));
  float zon = max(0., dot(n, normalize(vec3(-.6,-.62,.62))));
  vec3 k = mix(puim, mix(licht,donker,.45), vTint)*(.36+.85*zon)*(1.-.42*gat);
  float vol = smoothstep(1.,.92,d);
  uit = mix(vec4(0.,0.,0.,schaduw), vec4(k,1.), vol)*vDekking;
}`

function programma(gl, vertex, fragment) {
  const prog = gl.createProgram()
  for (const [soort, bron] of [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, fragment]]) {
    const s = gl.createShader(soort)
    gl.shaderSource(s, bron)
    gl.compileShader(s)
    gl.attachShader(prog, s)
  }
  gl.linkProgram(prog)
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return null
  const plaatsen = {}
  return { prog, u: (naam) => (plaatsen[naam] ??= gl.getUniformLocation(prog, naam)) }
}

const kleur = (stijl, naam) => {
  const h = stijl.getPropertyValue(naam).trim()
  return [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255)
}
const klem = (v, a, b) => Math.min(b, Math.max(a, v))

/**
 * @param canvas ligt met een rand van RAND rond het mozaïek
 * @param vak    het element van het mozaïek zelf, voor de plaats van de muis
 * @param bezem  het element dat meebeweegt
 * @param opDeel krijgt hoeveel procent vrij is, opVrij volgt als ook het water klaar is
 * @returns null zonder WebGL2
 */
export function maakOpgraving({ canvas, vak, bezem, hoog, leeg = false, opDeel, opVrij }) {
  const gl = canvas.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: false })
  if (!gl) return null
  const vlak = programma(gl, VLAK, AS), los = programma(gl, LOS, KORREL)
  if (!vlak || !los) return null
  const lot = toeval(79)
  const nx = Math.round((1 + 2 * RAND) * CELLEN), ny = Math.round((hoog + 2 * RAND) * CELLEN)
  const begin = new Float32Array(nx * ny), h = new Float32Array(nx * ny), traag = new Float32Array(nx * ny)
  const binnen = new Uint8Array(nx * ny)
  let totaal = 0

  // De as: glooiend, met een grillige rand die over de lijst valt
  const rooster = Float32Array.from({ length: 64 * 64 }, lot)
  const ruis = (x, y) => {
    const i = Math.floor(x), j = Math.floor(y), f = x - i, g = y - j
    const a = f * f * (3 - 2 * f), b = g * g * (3 - 2 * g), r = (p, q) => rooster[(q & 63) * 64 + (p & 63)]
    return (r(i, j) * (1 - a) + r(i + 1, j) * a) * (1 - b) + (r(i, j + 1) * (1 - a) + r(i + 1, j + 1) * a) * b
  }
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
    const x = (i + 0.5) / CELLEN - RAND, y = (j + 0.5) / CELLEN - RAND, c = j * nx + i
    const buiten = Math.max(-x, x - 1, -y, y - hoog)
    const grens = 0.006 + 0.046 * ruis(x * 8 + 20, y * 8 + 20) + 0.014 * ruis(x * 40, y * 40)
    const val = klem((grens - buiten) / 0.04, 0, 1)
    begin[c] = val * val * (3 - 2 * val) * (0.72 + 0.4 * ruis(x * 4 + 9, y * 4 + 9) + 0.14 * ruis(x * 17, y * 17))
    traag[c] = 0.4 * ruis(x * 6 + 40, y * 6 + 3) + 0.6 * ruis(x * 50, y * 50)
    binnen[c] = buiten < 0 ? 1 : 0
    totaal += binnen[c]
  }
  const stenen = Array.from({ length: STENEN }, () => {
    const x = lot() * 1.04 - 0.02, y = lot() * (hoog + 0.04) - 0.02
    return { bx: x, by: y, x, y, vx: 0, vy: 0, r: 0.013 + 0.03 * lot() ** 3.2, draai: lot() * 6.3, tint: lot() * 0.8, wacht: lot() * 0.6, a: 1, weg: false }
  })
  const stof = Array.from({ length: STOF }, () => ({ leven: 0 }))
  let stofNr = 0

  const hoeken = gl.createBuffer(), punten = gl.createBuffer()
  const rij = new Float32Array((STENEN + STOF) * GETALLEN)
  const vlakVao = gl.createVertexArray(), losVao = gl.createVertexArray()
  gl.bindVertexArray(vlakVao)
  gl.bindBuffer(gl.ARRAY_BUFFER, hoeken)
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), gl.STATIC_DRAW)
  const hoek = gl.getAttribLocation(vlak.prog, 'hoek')
  gl.enableVertexAttribArray(hoek)
  gl.vertexAttribPointer(hoek, 2, gl.FLOAT, false, 0, 0)
  gl.bindVertexArray(losVao)
  gl.bindBuffer(gl.ARRAY_BUFFER, punten)
  gl.bufferData(gl.ARRAY_BUFFER, rij.byteLength, gl.DYNAMIC_DRAW)
  ;[['plek', 2, 0], ['groot', 1, 2], ['draai', 1, 3], ['tint', 1, 4], ['dekking', 1, 5], ['soort', 1, 6]].forEach(([naam, n, plek]) => {
    const a = gl.getAttribLocation(los.prog, naam)
    gl.enableVertexAttribArray(a)
    gl.vertexAttribPointer(a, n, gl.FLOAT, false, GETALLEN * 4, plek * 4)
  })
  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture())
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.R16F, nx, ny, 0, gl.RED, gl.FLOAT, h)
  for (const k of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, k, gl.LINEAR)
  for (const k of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE)
  gl.enable(gl.BLEND)
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA)
  const stijl = getComputedStyle(canvas)
  for (const p of [vlak, los]) {
    gl.useProgram(p.prog)
    gl.uniform1f(p.u('hoog'), hoog)
    gl.uniform3fv(p.u('licht'), kleur(stijl, '--ash-light'))
    gl.uniform3fv(p.u('donker'), kleur(stijl, '--ash-dark'))
    gl.uniform3fv(p.u('puim'), kleur(stijl, '--ash-pumice'))
    if (p === vlak) gl.uniform3fv(p.u('glans'), kleur(stijl, '--water-shine'))
  }

  // as: je kan vegen. rest: wat er nog ligt, valt weg. water: het mozaïek wordt gespoeld.
  let fase = leeg ? 'vrij' : 'as', tijd = 0, water = leeg ? 1 : 0, vuil = true, deel = -1
  let loop = 0, vorig = 0, zichtbaar = true, gestopt = false
  let hand = null, pad = null, leg = null, straks = false
  const bron = [0.5, hoog / 2]
  const stok = { x: 1.0, y: hoog * 0.8, hoek: 28, doel: 28 }
  if (leeg) stenen.forEach((s) => { s.weg = true })
  else h.set(begin)

  const meet = () => {
    let bedekt = 0
    for (let c = 0; c < h.length; c++) if (binnen[c] && h[c] > 0.1) bedekt++
    const vrij = 1 - bedekt / totaal
    const nieuw = fase === 'as' ? Math.min(99, Math.floor(vrij * 100)) : fase === 'strooi' ? 0 : 100
    if (nieuw !== deel) { deel = nieuw; opDeel(deel) }
    return vrij
  }

  function veeg(ax, ay, bx, by, R, dt) {
    const dx = bx - ax, dy = by - ay, lengte = Math.hypot(dx, dy)
    if (lengte < 1e-4) return
    const ux = dx / lengte, uy = dy / lengte, druk = 1 - Math.exp((-2.6 * lengte) / R)
    const i0 = Math.max(0, Math.floor((Math.min(ax, bx) - R + RAND) * CELLEN)), i1 = Math.min(nx - 1, Math.ceil((Math.max(ax, bx) + R + RAND) * CELLEN))
    const j0 = Math.max(0, Math.floor((Math.min(ay, by) - R + RAND) * CELLEN)), j1 = Math.min(ny - 1, Math.ceil((Math.max(ay, by) + R + RAND) * CELLEN))
    let massa = 0
    for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
      const c = j * nx + i
      if (!h[c]) continue
      const px = (i + 0.5) / CELLEN - RAND - ax, py = (j + 0.5) / CELLEN - RAND - ay
      const t = klem((px * dx + py * dy) / (lengte * lengte), 0, 1)
      const d = Math.hypot(px - dx * t, py - dy * t) / R
      if (d >= 1) continue
      // De twijgen van de bezem laten strepen na, vooral aan de rand
      const twijg = 0.35 + 0.95 * ruis((px * uy - py * ux) * 85 + 30, 5)
      const weg = h[c] * Math.min(1, druk * Math.min(1, (1 - d * d) * 1.7) * twijg * 1.25)
      massa += weg
      h[c] -= weg
      if (h[c] < 0.07) h[c] = 0
    }
    // Een deel schuift voor de bezem uit en hoopt zich op, maar nooit op een stuk dat al vrij is
    for (let n = 0; n < 26; n++) {
      const voor = R * (0.95 + Math.random() * 0.4), opzij = R * (Math.random() * 2 - 1) * 1.05
      const i = Math.round((bx + ux * voor - uy * opzij + RAND) * CELLEN), j = Math.round((by + uy * voor + ux * opzij + RAND) * CELLEN)
      for (let q = -1; q <= 1; q++) for (let p = -1; p <= 1; p++) {
        if (i + p < 0 || j + q < 0 || i + p >= nx || j + q >= ny) continue
        const c = (j + q) * nx + i + p
        if (h[c] > 0.3) h[c] = Math.min(1.45, h[c] + (massa * 0.4) / 26 / (p || q ? 14 : 5))
      }
    }
    const vaart = klem(lengte / Math.max(dt, 0.008), 0.3, 2.6)
    for (const s of stenen) {
      if (s.weg) continue
      const px = s.x - ax, py = s.y - ay, t = klem((px * dx + py * dy) / (lengte * lengte), 0, 1)
      const ox = px - dx * t, oy = py - dy * t, d = Math.hypot(ox, oy)
      if (d > R + s.r * 0.4) continue
      const duw = vaart * (0.55 + Math.random() * 0.6)
      s.vx = ux * duw + (ox / (d + 0.01)) * vaart * 0.25
      s.vy = uy * duw + (oy / (d + 0.01)) * vaart * 0.25
    }
    const wolken = Math.min(5, Math.round(massa * 0.03 + Math.random() * 0.6))
    for (let n = 0; n < wolken; n++) {
      stof[stofNr = (stofNr + 1) % STOF] = {
        x: bx + (Math.random() - 0.5) * R * 1.6, y: by + (Math.random() - 0.5) * R * 1.6, r: 0.07 + Math.random() * 0.1,
        vx: ux * vaart * 0.16 + (Math.random() - 0.5) * 0.06, vy: uy * vaart * 0.16 - 0.03 - Math.random() * 0.05, tint: Math.random(), draai: 0, leven: 1,
      }
    }
    bron[0] = klem(bx, 0, 1); bron[1] = klem(by, 0, hoog)
    vuil = true
  }

  const zetBezem = () => {
    const b = vak.clientWidth
    bezem.style.transform = `translate(${stok.x * b}px, ${stok.y * b}px) rotate(${stok.hoek}deg)`
  }
  const naar = (x, y, R, dt) => {
    leg = null
    if (hand) {
      if (fase === 'as') veeg(hand.x, hand.y, x, y, R, dt)
      stok.doel = 28 + klem((x - hand.x) / Math.max(dt, 0.008), -1.6, 1.6) * 20
    }
    hand = { x, y }
    stok.x = x; stok.y = y
  }

  const neerleggen = () => { leg = { x: 0.8, y: hoog * 0.72 } }

  function reken(dt) {
    let bezig = false
    if (pad) {
      pad.t = Math.min(1, pad.t + dt / pad.duur)
      const [x, y] = pad.lijn(pad.t)
      naar(x, y, pad.breed, dt)
      if (pad.t === 1) { const einde = pad.einde; pad = null; hand = null; stok.doel = 28; einde?.() }
      bezig = true
    }
    if (leg) {
      const k = Math.min(1, dt * 5)
      stok.x += (leg.x - stok.x) * k; stok.y += (leg.y - stok.y) * k
      if (Math.hypot(leg.x - stok.x, leg.y - stok.y) < 0.003) leg = null
      bezig = true
    }
    if (fase === 'rest') {
      let over = 0
      for (let c = 0; c < h.length; c++) if (h[c]) { h[c] = Math.max(0, h[c] - dt * (0.5 + traag[c] * 2.6)); over += h[c] }
      for (const s of stenen) if (!s.weg && s.a === 1) { s.vx += (s.x - bron[0]) * dt * 7; s.vy += (s.y - bron[1]) * dt * 7 + dt }
      tijd += dt
      vuil = bezig = true
      if (!over && tijd > 0.5) { fase = 'water'; stenen.forEach((s) => { s.weg = true }) }
    } else if (fase === 'water') {
      water = Math.min(1, water + dt / 2.1)
      bezig = true
      if (water === 1) { fase = 'vrij'; opVrij() }
    } else if (fase === 'strooi') {
      tijd = Math.min(1, tijd + dt / 2.2)
      for (let c = 0; c < h.length; c++) h[c] = begin[c] * klem((tijd * 1.7 - traag[c] * 0.7), 0, 1)
      vuil = bezig = true
      if (tijd === 1) { h.set(begin); water = 0; fase = 'as'; hand = null; if (straks) { straks = false; veegAlles() } }
    }
    for (const s of stenen) {
      if (s.weg || !(s.vx || s.vy)) continue
      const v = Math.hypot(s.vx, s.vy)
      s.x += s.vx * dt; s.y += s.vy * dt
      s.draai += (v * dt * Math.sign(s.vx || 1)) / (s.r * 1.4)
      const rem = Math.exp(-3.2 * dt)
      s.vx *= rem; s.vy *= rem
      if (v < 0.015) s.vx = s.vy = 0
      if (Math.max(-s.x, s.x - 1, -s.y, s.y - hoog) > 0.01) s.a -= dt * 5
      if (s.a <= 0) s.weg = true
      bezig = true
    }
    for (const s of stof) {
      if (s.leven <= 0) continue
      s.leven -= dt * 1.1
      s.x += s.vx * dt; s.y += s.vy * dt; s.r += dt * 0.09
      bezig = true
    }
    if (Math.abs(stok.doel - stok.hoek) > 0.3) { stok.hoek += (stok.doel - stok.hoek) * Math.min(1, dt * 10); bezig = true }
    return bezig
  }

  function teken(nu) {
    loop = 0
    const dt = klem((nu - vorig) / 1000, 0.001, 0.05)
    vorig = nu
    const bezig = reken(dt)
    const dpr = Math.min(1.75, devicePixelRatio)
    const W = Math.round(canvas.clientWidth * dpr), H = Math.round(canvas.clientHeight * dpr)
    if (!W) return
    if (canvas.width !== W || canvas.height !== H) { canvas.width = W; canvas.height = H }
    gl.viewport(0, 0, W, H)
    if (vuil) {
      gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, nx, ny, gl.RED, gl.FLOAT, h)
      vuil = false
      if (meet() >= KLAAR && fase === 'as' && !pad) { fase = 'rest'; tijd = 0; meet() }
    }
    gl.clear(gl.COLOR_BUFFER_BIT)
    if (fase !== 'vrij') {
      gl.useProgram(vlak.prog)
      gl.uniform1f(vlak.u('water'), water)
      gl.uniform2fv(vlak.u('bron'), bron)
      gl.bindVertexArray(vlakVao)
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4)
    }
    let n = 0
    const zet = (...g) => { rij.set(g, n * GETALLEN); n++ }
    for (const s of stenen) {
      if (s.weg) continue
      // Bij het strooien vallen de stenen van dichtbij naar beneden
      const val = fase === 'strooi' ? klem((tijd - s.wacht) / 0.3, 0, 1) : 1
      if (val) zet(s.x, s.y, s.r * 1.55 * (1 + (1 - val) * 2.5), s.draai, s.tint, s.a * val, 0)
    }
    for (const s of stof) if (s.leven > 0) zet(s.x, s.y, s.r * 2, 0, s.tint, Math.min(1, s.leven * 1.3, (1 - s.leven) * 8), 1)
    if (n) {
      gl.useProgram(los.prog)
      gl.uniform1f(los.u('schaal'), W / (1 + 2 * RAND))
      gl.bindVertexArray(losVao)
      gl.bindBuffer(gl.ARRAY_BUFFER, punten)
      gl.bufferSubData(gl.ARRAY_BUFFER, 0, rij, 0, n * GETALLEN)
      gl.drawArrays(gl.POINTS, 0, n)
    }
    zetBezem()
    if (bezig || fase === 'rest') vraag()
  }
  function vraag() {
    if (loop || gestopt || !zichtbaar) return
    vorig = Math.max(vorig, performance.now() - 16)
    loop = requestAnimationFrame(teken)
  }

  function veegAlles() {
    // Valt de as nog, dan begint de bezem zodra ze ligt
    if (fase === 'strooi') straks = true
    if (fase !== 'as') return
    hand = null
    const banen = 8
    const lijn = (t) => {
      const b = Math.min(banen - 0.001, t * banen), i = Math.floor(b), f = b - i, s = f * f * (3 - 2 * f)
      return [i % 2 ? 1.02 - 1.04 * s : -0.02 + 1.04 * s, (hoog * (b * 0.94 + 0.35)) / banen]
    }
    pad = { t: 0, duur: 4.6, breed: BORSTEL * 1.35, lijn, einde: () => { if (fase === 'as') { fase = 'rest'; tijd = 0 } } }
    vraag()
  }

  let laatste = 0
  const beweeg = (e) => {
    if (fase !== 'as' || (pad && !pad.stoort)) return
    if (pad) { pad = null; hand = null }
    const r = vak.getBoundingClientRect()
    const dt = klem((e.timeStamp - laatste) / 1000, 0.004, 0.05)
    laatste = e.timeStamp
    // Met een vinger zie je minder wat je doet, dus veeg je breder
    naar((e.clientX - r.x) / r.width, (e.clientY - r.y) / r.width, BORSTEL * (e.pointerType === 'touch' ? 1.4 : 1), dt)
    vraag()
  }
  const laatLos = () => { if (!pad) { hand = null; stok.doel = 28; vraag() } }
  const neer = (e) => { if (e.pointerType === 'touch') laatLos(); beweeg(e) }
  vak.addEventListener('pointerdown', neer)
  vak.addEventListener('pointermove', beweeg)
  for (const naam of ['pointerleave', 'pointercancel']) vak.addEventListener(naam, laatLos)
  const maat = new ResizeObserver(vraag)
  maat.observe(canvas)
  const kijk = new IntersectionObserver(([e]) => { zichtbaar = e.isIntersecting; vraag() })
  kijk.observe(canvas)
  meet()
  vraag()

  return {
    // Eén veeg, precies over de ogen
    ogen() {
      if (fase !== 'as' || pad || deel > 0) return
      hand = null
      pad = { t: 0, duur: 1.5, breed: BORSTEL * 0.95, stoort: true, lijn: (t) => { const s = t * t * (3 - 2 * t); return [1.02 - 0.8 * s, 0.465 - 0.02 * Math.sin(s * 3.1)] },
        // Daarna ligt de bezem opzij, zodat de hond je kan aankijken
        einde: neerleggen }
      vraag()
    },
    veegAlles,
    strooi() {
      if (fase !== 'vrij') return
      for (const s of stenen) Object.assign(s, { x: s.bx, y: s.by, vx: 0, vy: 0, a: 1, weg: false })
      fase = 'strooi'; tijd = 0; water = 1; hand = null
      neerleggen()
      vraag()
    },
    stop() {
      gestopt = true
      cancelAnimationFrame(loop)
      maat.disconnect(); kijk.disconnect()
      vak.removeEventListener('pointerdown', neer)
      vak.removeEventListener('pointermove', beweeg)
      for (const naam of ['pointerleave', 'pointercancel']) vak.removeEventListener(naam, laatLos)
      gl.getExtension('WEBGL_lose_context')?.loseContext()
    },
  }
}

export function romeins(n) {
  let uit = ''
  for (const [w, t] of [[100, 'C'], [90, 'XC'], [50, 'L'], [40, 'XL'], [10, 'X'], [9, 'IX'], [5, 'V'], [4, 'IV'], [1, 'I']]) while (n >= w) { uit += t; n -= w }
  return uit
}
