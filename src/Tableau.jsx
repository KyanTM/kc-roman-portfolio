import { useEffect, useRef } from 'react'

// Toont een mozaïek. In de HTML staat een gewone afbeelding. Zodra het mozaïek in beeld komt,
// legt WebGL dezelfde steentjes één voor één en vangen ze het licht van je muis.
const VERTEX = `#version 300 es
in vec2 hoek; in vec2 plek; in vec4 vorm; in vec3 kleur; in float nr;
uniform vec2 maat; uniform float tijd; uniform vec2 licht;
out vec3 vKleur; out vec2 vHoek; out float vLicht; out float vAlfa;
float ruis(float n){ return fract(sin(n*91.3458)*47453.5453); }
void main(){
  float begin = nr*.78 + ruis(nr*977.)*.1;
  float t = clamp((tijd-begin)/.12,0.,1.); t = 1.-pow(1.-t,3.);
  float a = vorm.x*3.14159265 + (1.-t)*(ruis(nr*31.)-.5)*3.;
  vec2 p = hoek*vorm.yz*12.75*(1.+vec2(ruis(nr*17.+hoek.x+hoek.y*3.)-.5, ruis(nr*53.+hoek.x*2.-hoek.y)-.5)*.18);
  p *= 1.+(1.-t)*1.4;
  vec2 m = plek*maat;
  vec2 kantel = vec2(ruis(nr*7.1)-.5, ruis(nr*3.7)-.5);
  vec2 d = licht*maat-m; float af = length(d)/maat.x;
  vLicht = pow(max(0., 1.-length(kantel*1.6-normalize(d+.001)*min(af*2.2,.8))), 3.)*exp(-af*af*9.);
  m += (1.-t)*vec2((ruis(nr*5.)-.5)*60., -90.*(1.-t));
  vec2 q = m+vec2(p.x*cos(a)-p.y*sin(a), p.x*sin(a)+p.y*cos(a));
  gl_Position = vec4(q/maat*vec2(2.,-2.)+vec2(-1.,1.),0.,1.);
  vKleur = kleur; vHoek = hoek; vAlfa = t;
}`
const FRAGMENT = `#version 300 es
precision mediump float;
in vec3 vKleur; in vec2 vHoek; in float vLicht; in float vAlfa; out vec4 uit;
void main(){
  vec2 r = smoothstep(.62,1.,abs(vHoek))*sign(vHoek);
  float schuin = dot(r, vec2(-.7,-.7));
  vec3 k = vKleur*(1.+schuin*.2) + schuin*.035;
  k += (vKleur*.75+vec3(.28,.22,.14))*vLicht*.85;
  uit = vec4(k,1.)*smoothstep(0.,.35,vAlfa);
}`

const rustig = () => matchMedia('(prefers-reduced-motion: reduce)').matches

function start(canvas, buffer, { legen, klaar }) {
  const gl = canvas.getContext('webgl2', { alpha: true, antialias: true, premultipliedAlpha: true, powerPreference: 'low-power' })
  if (!gl) return null
  const prog = gl.createProgram()
  for (const [soort, bron] of [[gl.VERTEX_SHADER, VERTEX], [gl.FRAGMENT_SHADER, FRAGMENT]]) {
    const s = gl.createShader(soort)
    gl.shaderSource(s, bron)
    gl.compileShader(s)
    gl.attachShader(prog, s)
  }
  gl.linkProgram(prog)
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return null
  gl.useProgram(prog)
  const kop = new DataView(buffer)
  const w = kop.getUint16(0, true), h = kop.getUint16(2, true), n = kop.getUint32(4, true)
  const vast = (naam, data, aantal, type, norm, stap, plek, deler) => {
    const a = gl.getAttribLocation(prog, naam)
    if (data) { gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW) }
    gl.enableVertexAttribArray(a)
    gl.vertexAttribPointer(a, aantal, type, norm, stap, plek)
    gl.vertexAttribDivisor(a, deler)
  }
  // 10 bytes per steentje worden 16 bytes, want de kaart wil veelvouden van 4
  const rij = new ArrayBuffer(n * 16), v = new DataView(rij), b = new Uint8Array(buffer, 8)
  const u8 = new Uint8Array(rij)
  for (let i = 0; i < n; i++) {
    for (let j = 0; j < 4; j++) u8[i * 16 + j] = b[i * 10 + j]
    u8[i * 16 + 4] = b[i * 10 + 4]; u8[i * 16 + 5] = b[i * 10 + 5]; u8[i * 16 + 6] = b[i * 10 + 6]
    for (let j = 0; j < 3; j++) u8[i * 16 + 8 + j] = b[i * 10 + 7 + j]
    v.setFloat32(i * 16 + 12, i / n, true)
  }
  vast('hoek', new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), 2, gl.FLOAT, false, 0, 0, 0)
  vast('plek', rij, 2, gl.UNSIGNED_SHORT, true, 16, 0, 1)
  vast('vorm', null, 4, gl.UNSIGNED_BYTE, true, 16, 4, 1)
  vast('kleur', null, 3, gl.UNSIGNED_BYTE, true, 16, 8, 1)
  vast('nr', null, 1, gl.FLOAT, false, 16, 12, 1)
  gl.enable(gl.BLEND)
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA)
  const u = (naam) => gl.getUniformLocation(prog, naam)
  const uTijd = u('tijd'), uLicht = u('licht'), uMaat = u('maat')
  gl.uniform2f(uMaat, w, h)
  let tijd = legen ? 0 : 1, loop = 0, vorig = 0
  const licht = { x: 0.2, y: -0.3, dx: 0.2, dy: -0.3 }
  const teken = (nu) => {
    loop = 0
    const dt = Math.min(0.05, (nu - vorig) / 1000 || 0.016)
    vorig = nu
    tijd = Math.min(1, tijd + dt / 2.6)
    licht.x += (licht.dx - licht.x) * Math.min(1, dt * 7)
    licht.y += (licht.dy - licht.y) * Math.min(1, dt * 7)
    const dpr = Math.min(2, devicePixelRatio)
    const W = Math.round(canvas.clientWidth * dpr), H = Math.round(canvas.clientHeight * dpr)
    if (!W) return
    if (canvas.width !== W || canvas.height !== H) { canvas.width = W; canvas.height = H; gl.viewport(0, 0, W, H) }
    gl.clear(gl.COLOR_BUFFER_BIT)
    gl.uniform1f(uTijd, tijd)
    gl.uniform2f(uLicht, licht.x, licht.y)
    gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, n)
    klaar()
    if (tijd < 1 || Math.hypot(licht.dx - licht.x, licht.dy - licht.y) > 0.002) vraag()
  }
  const vraag = () => { if (!loop) loop = requestAnimationFrame(teken) }
  const maat = new ResizeObserver(vraag)
  maat.observe(canvas)
  vraag()
  return {
    schijn: (x, y) => { licht.dx = x; licht.dy = y; vraag() },
    stop: () => { cancelAnimationFrame(loop); maat.disconnect(); gl.getExtension('WEBGL_lose_context')?.loseContext() },
  }
}

export default function Mozaiek({ naam, alt, breed = 800, hoog = 800, eerst = false, gelegd = false, className = '' }) {
  const doos = useRef(null)
  useEffect(() => {
    const el = doos.current
    if (rustig() || !('IntersectionObserver' in window)) return
    let spel, weg = false, canvas
    // Wat bij het laden al zichtbaar is, blijft gewoon staan. Alles daaronder wordt gelegd terwijl je kijkt.
    const alZichtbaar = eerst || gelegd || (el.getBoundingClientRect().top < innerHeight && performance.now() < 4000 && scrollY < 10)
    const data = fetch(`/mozaiek/${naam}.bin`).then((r) => { if (!r.ok) throw new Error(r.status); return r.arrayBuffer() }).catch(() => null)
    if (!alZichtbaar) data.then((d) => { if (d && !weg && !spel) el.dataset.staat = 'leeg' })
    const maak = async () => {
      const d = await data
      if (!d || weg) return
      canvas = document.createElement('canvas')
      canvas.setAttribute('aria-hidden', 'true')
      el.append(canvas)
      spel = start(canvas, d, { legen: !alZichtbaar, klaar: () => { el.dataset.staat = 'gelegd' } })
      if (!spel) { canvas.remove(); delete el.dataset.staat }
    }
    const kijk = new IntersectionObserver(([e]) => { if (e.isIntersecting) { kijk.disconnect(); maak() } }, { threshold: 0.25 })
    kijk.observe(el)
    const beweeg = (e) => { const r = el.getBoundingClientRect(); spel?.schijn((e.clientX - r.x) / r.width, (e.clientY - r.y) / r.height) }
    const weggaan = () => spel?.schijn(0.2, -0.3)
    el.addEventListener('pointermove', beweeg)
    el.addEventListener('pointerleave', weggaan)
    return () => {
      weg = true
      kijk.disconnect()
      el.removeEventListener('pointermove', beweeg)
      el.removeEventListener('pointerleave', weggaan)
      spel?.stop()
      canvas?.remove()
      delete el.dataset.staat
    }
  }, [naam, eerst, gelegd])
  return (
    <div className={`mozaiek ${className}`} ref={doos} style={{ '--verhouding': `${breed} / ${hoog}` }}>
      <img src={`/mozaiek/${naam}.webp`} width={breed} height={hoog} alt={alt} loading={eerst ? 'eager' : 'lazy'} />
    </div>
  )
}
