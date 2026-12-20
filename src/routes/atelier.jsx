import { createFileRoute } from '@tanstack/react-router'
import { useEffect, useRef, useState } from 'react'
import { hoeken, toeval, VELDEN } from '../mozaiek'
import Muur from '../Muur'
import Ophangen from '../Ophangen'
import { milliseconden } from '../tijd'
import { kanoniek } from '../adres'

export const Route = createFileRoute('/atelier')({
  head: () => ({ meta: [{ title: 'Atelier | Kyan Collier' }, { name: 'description', content: 'Maak van je eigen foto een Romeins mozaïek, gewoon in je browser.' }], links: [kanoniek('/atelier')] }),
  component: Atelier,
})

const ZIJDE = 900 // langste zijde waarop we de steentjes leggen
const GROF = 2 // het doek is dubbel zo scherp
const MAX = 25 * 1024 * 1024

function Atelier() {
  const doek = useRef(null)
  const kiezer = useRef(null)
  const werker = useRef(null)
  const bron = useRef(null)
  const loop = useRef(0)
  const [staat, zetStaat] = useState('leeg') // leeg, bezig, klaar, fout
  const [fout, zetFout] = useState('')
  const [steen, zetSteen] = useState(9)
  const [aantal, zetAantal] = useState(0)
  const [sleept, zetSleept] = useState(false)
  const [eigen, zetEigen] = useState(false) // mijn bosfoto hoort niet op de muur
  const [hangt, zetHangt] = useState(false)
  const [nieuw, zetNieuw] = useState(null)

  const mis = (tekst) => { zetFout(tekst); zetStaat('fout') }

  const leg = (grootte) => {
    const { data, width, height } = bron.current
    cancelAnimationFrame(loop.current)
    werker.current?.terminate()
    zetStaat('bezig')
    const w = (werker.current = new Worker(new URL('../legger.worker.js', import.meta.url), { type: 'module' }))
    w.onerror = () => mis('Het leggen is mislukt. Probeer een andere foto.')
    w.onmessage = ({ data: d }) => {
      if (d.fout) return mis('Het leggen is mislukt. Probeer een andere foto.')
      if (!d.mozaiek) return
      w.terminate()
      toon(d.mozaiek)
    }
    w.postMessage({ beeld: { data: new Uint8ClampedArray(data), width, height }, opties: { steen: grootte, deel: 0.12, mengsel: 0.45 } })
  }

  // Legt de steentjes zichtbaar, van de omtrek naar de vulling
  const toon = (m) => {
    const c = doek.current
    c.width = m.w * GROF
    c.height = m.h * GROF
    const ctx = c.getContext('2d')
    ctx.fillStyle = getComputedStyle(c).getPropertyValue('--color-grout')
    ctx.fillRect(0, 0, c.width, c.height)
    zetAantal(0)
    zetStaat('leggen')
    const R = toeval(3)
    const begin = performance.now()
    const duur = matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : milliseconden(c, '--time-mosaic')
    ctx.strokeStyle = getComputedStyle(c).getPropertyValue('--tile-highlight')
    let i = 0
    const stap = (nu) => {
      const t = duur ? Math.min(1, (nu - begin) / duur) : 1
      const tot = Math.round(m.n * t)
      for (; i < tot; i++) {
        const [r, g, b] = m.steen.subarray(i * VELDEN + 5, i * VELDEN + 8)
        ctx.fillStyle = `rgb(${r | 0},${g | 0},${b | 0})`
        ctx.beginPath()
        const h = hoeken(m, i, R)
        h.forEach(([x, y], n) => ctx[n ? 'lineTo' : 'moveTo'](x * GROF, y * GROF))
        ctx.closePath()
        ctx.fill()
        // licht op de bovenkant, schaduw onderaan
        ctx.lineWidth = 1.4
        ctx.beginPath(); ctx.moveTo(h[3][0] * GROF, h[3][1] * GROF); ctx.lineTo(h[0][0] * GROF, h[0][1] * GROF); ctx.lineTo(h[1][0] * GROF, h[1][1] * GROF); ctx.stroke()
      }
      zetAantal(i)
      if (t < 1) loop.current = requestAnimationFrame(stap)
      else zetStaat('klaar')
    }
    loop.current = requestAnimationFrame(stap)
  }

  const open = async (blob, vanBezoeker = true) => {
    if (!blob || hangt) return
    cancelAnimationFrame(loop.current)
    werker.current?.terminate()
    if (blob.type && !blob.type.startsWith('image/')) return mis('Dit is geen foto. Kies een jpg, png of webp.')
    if (blob.size > MAX) return mis('Deze foto is groter dan 25 MB. Kies een kleinere.')
    zetStaat('bezig')
    try {
      const im = await createImageBitmap(blob, { imageOrientation: 'from-image' })
      const s = Math.min(1, ZIJDE / Math.max(im.width, im.height))
      const c = document.createElement('canvas')
      c.width = Math.max(40, Math.round(im.width * s))
      c.height = Math.max(40, Math.round(im.height * s))
      const ctx = c.getContext('2d', { willReadFrequently: true })
      ctx.drawImage(im, 0, 0, c.width, c.height)
      bron.current = ctx.getImageData(0, 0, c.width, c.height)
      zetEigen(vanBezoeker)
      leg(steen)
    } catch {
      mis('Je browser kan deze foto niet openen. Probeer een jpg of png.')
    }
  }
  const voorbeeld = async () => {
    zetStaat('bezig')
    try {
      const r = await fetch('/beeld/bos.webp')
      if (!r.ok) throw new Error()
      await open(await r.blob(), false)
    } catch { mis('Het voorbeeld laadt niet. Kijk je verbinding na of kies een eigen foto.') }
  }
  const bewaar = () => doek.current.toBlob((b) => {
    const a = Object.assign(document.createElement('a'), { href: URL.createObjectURL(b), download: 'mijn-mozaiek.png' })
    a.click()
    setTimeout(() => URL.revokeObjectURL(a.href), 2000)
  })

  useEffect(() => {
    const plak = (e) => { const f = [...(e.clipboardData?.files ?? [])][0]; if (f) open(f) }
    addEventListener('paste', plak)
    return () => removeEventListener('paste', plak)
  })
  useEffect(() => () => { cancelAnimationFrame(loop.current); werker.current?.terminate() }, [])

  return (
    <>
    <section className="vertrek atelier" data-vertrek="omber">
      <div className="tekst">
        <h1>Leg je eigen mozaïek</h1>
        <p className="lead">Kies een foto en kijk hoe ze in steentjes verandert.</p>
        <div className="knoppen">
          <button className="knop" type="button" onClick={() => kiezer.current.click()} disabled={staat === 'bezig'}>Kies een foto</button>
          <button className="knop stil" type="button" onClick={voorbeeld} disabled={staat === 'bezig'}>Gebruik mijn bosfoto</button>
        </div>
        <input ref={kiezer} type="file" accept="image/*" hidden onChange={(e) => { open(e.target.files[0]); e.target.value = '' }} />
        <label className="maat">
          <span>Grootte van de steentjes</span>
          <input type="range" min="6" max="20" value={steen} disabled={!bron.current || staat === 'bezig'} style={{ '--deel': `${((steen - 6) / 14) * 100}%` }} onChange={(e) => zetSteen(+e.target.value)} onPointerUp={() => bron.current && leg(steen)} onKeyUp={(e) => /^(Arrow|Home|End|Page)/.test(e.key) && bron.current && leg(steen)} />
        </label>
        {staat === 'klaar' && (
          <div className="knoppen">
            {eigen && <button className="knop" type="button" onClick={() => zetHangt(true)}>Hang aan de muur</button>}
            <button className="knop stil" type="button" onClick={bewaar}>Bewaar als afbeelding</button>
          </div>
        )}
        <p className="klein">Je foto blijft in je browser. Hang je je mozaïek aan de muur, dan verstuur je alleen de steentjes en je naam.</p>
      </div>
      <div
        className="werkbank" data-staat={staat} data-sleept={sleept || undefined}
        onDragOver={(e) => { e.preventDefault(); zetSleept(true) }}
        onDragLeave={() => zetSleept(false)}
        onDrop={(e) => { e.preventDefault(); zetSleept(false); open(e.dataTransfer.files[0]) }}
      >
        <canvas ref={doek} hidden={staat !== 'klaar' && staat !== 'leggen'} role="img" aria-label="Je foto als mozaïek" />
        {staat === 'leeg' && <div className="leeg"><img src="/mozaiek/logo.webp" width="900" height="900" alt="" /><p>Je kan een foto ook hierheen slepen.</p></div>}
        {staat === 'fout' && <div className="leeg" role="alert"><p>{fout}</p><button className="knop" type="button" onClick={() => kiezer.current.click()}>Kies een andere foto</button></div>}
        <p className="teller" role="status" aria-busy={staat === 'leggen'}>{staat === 'bezig' ? 'De steentjes worden gekapt…' : staat === 'klaar' || staat === 'leggen' ? `${aantal.toLocaleString('nl-BE')} steentjes gelegd` : ''}</p>
      </div>
    </section>
    <Muur nieuw={nieuw} />
    {hangt && <Ophangen bron={bron.current} sluit={() => zetHangt(false)} klaar={(id) => { zetHangt(false); zetNieuw(id) }} />}
    </>
  )
}
