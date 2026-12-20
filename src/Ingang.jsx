import { useEffect, useRef, useState } from 'react'
import { beeld, moment } from './uur'

// Kiest het vaste beeld van het juiste uur nog voor de pagina getoond wordt
const kies = `(()=>{const m=(${moment})();if(m!=='middag')for(const e of document.currentScript.previousElementSibling.children){const k=e.srcset?'srcset':'src';e.setAttribute(k,e.getAttribute(k).replace('.webp','-'+m+'.webp'))}})()`

// De ingang: een vast beeld van mijn poort in de HTML, met daarover de 3D-scène zodra die geladen is.
export default function Ingang() {
  const doos = useRef(null)
  const doek = useRef(null)
  const spel = useRef(null)
  const [staat, zetStaat] = useState('beeld') // beeld, klaar
  const [lijnen, zetLijnen] = useState(false)
  const [uur] = useState(() => (typeof window === 'undefined' ? 'middag' : moment()))

  useEffect(() => {
    const el = doos.current
    const rustig = matchMedia('(prefers-reduced-motion: reduce)').matches
    let weg = false
    const voortgang = () => {
      const r = el.getBoundingClientRect()
      // Op een laag scherm scrollt de hele ingang mee, ook de knoppen.
      if (r.height <= el.firstElementChild.offsetHeight) return 0
      return Math.min(1, Math.max(0, -r.top / Math.max(1, r.height - innerHeight)))
    }
    const rol = () => {
      const p = voortgang()
      el.style.setProperty('--p', p.toFixed(3))
      spel.current?.scroll(rustig ? 0 : p)
    }
    const beweeg = (e) => {
      const r = doek.current.getBoundingClientRect()
      const lens = e.pointerType === 'mouse' && e.target === doek.current
      spel.current?.muis((e.clientX - r.x) / r.width, (e.clientY - r.y) / r.height, lens)
    }
    const eraf = () => spel.current?.weg()
    addEventListener('scroll', rol, { passive: true })
    addEventListener('resize', rol)
    el.addEventListener('pointermove', beweeg)
    el.addEventListener('pointerleave', eraf)
    const kijk = new IntersectionObserver(([e]) => spel.current?.zicht(e.isIntersecting))
    kijk.observe(el)
    rol()
    import('./tempel').then(({ maakTempel }) => (weg ? null : maakTempel(doek.current, { rustig, uur }))).then((s) => {
      if (!s) return
      if (weg) return s.stop()
      spel.current = s
      rol()
      zetStaat('klaar')
    }).catch(() => {}) // zonder WebGL blijft het beeld staan
    return () => {
      weg = true
      removeEventListener('scroll', rol)
      removeEventListener('resize', rol)
      el.removeEventListener('pointermove', beweeg)
      el.removeEventListener('pointerleave', eraf)
      kijk.disconnect()
      spel.current?.stop()
      spel.current = null
    }
  }, [])

  const binnen = () => {
    const rustig = matchMedia('(prefers-reduced-motion: reduce)').matches
    const doel = document.getElementById('atrium')
    if (rustig || doos.current.offsetHeight <= doos.current.firstElementChild.offsetHeight) {
      doel.scrollIntoView()
      doel.focus({ preventScroll: true })
      return
    }
    const van = scrollY, naar = doel.getBoundingClientRect().top + scrollY, begin = performance.now()
    const stop = () => { gestopt = true }
    let gestopt = false
    for (const s of ['wheel', 'touchstart', 'keydown']) addEventListener(s, stop, { once: true, passive: true })
    const stap = (nu) => {
      if (gestopt) return
      const t = Math.min(1, (nu - begin) / 3400)
      scrollTo(0, van + (naar - van) * (t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2))
      if (t < 1) requestAnimationFrame(stap)
      else doel.focus({ preventScroll: true })
    }
    requestAnimationFrame(stap)
  }

  return (
    <section className="ingang" data-vertrek="rood" data-staat={staat} ref={doos}>
      <div className="toneel">
        <picture>
          <source media="(max-aspect-ratio: 95/100)" srcSet={beeld('ingang-gsm', uur)} suppressHydrationWarning />
          <img className="stil" src={beeld('ingang', uur)} suppressHydrationWarning alt="Een witte tempelpoort met rode deuren tegen een rode, beschilderde muur. Op het fries staat Kyan Collier." fetchPriority="high" />
        </picture>
        <script dangerouslySetInnerHTML={{ __html: kies }} />
        <canvas ref={doek} aria-hidden="true" />
        <div className="welkom">
          <h1>Ik ben Kyan. Achter deze poort zit wat ik maak.</h1>
          <p>Ik studeer Application Development &amp; AI aan Thomas More in Geel. Deze tempel modelleerde ik voor Artrium, mijn favoriete project.</p>
          <div className="knoppen">
            <button className="knop" type="button" onClick={binnen}>Open de poort</button>
            <button className="knop stil" type="button" aria-pressed={lijnen} disabled={staat !== 'klaar'} onClick={() => { zetLijnen(!lijnen); spel.current?.lijnen(!lijnen) }}>
              {lijnen ? 'Toon het marmer' : 'Toon het 3D-model'}
            </button>
          </div>
        </div>
      </div>
    </section>
  )
}
