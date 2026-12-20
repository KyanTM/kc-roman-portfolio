import { useEffect, useRef, useState } from 'react'
import { beeld, moment } from './uur'
import { milliseconden } from './tijd'

// Kiest het vaste beeld van het juiste uur nog voor de pagina getoond wordt
const kies = `(()=>{const m=(${moment})();if(m!=='middag')for(const e of document.currentScript.previousElementSibling.children){const k=e.srcset?'srcset':'src';e.setAttribute(k,e.getAttribute(k).replace('.webp','-'+m+'.webp'))}})()`

// De ingang: een vast beeld van mijn poort in de HTML, met daarover de 3D-scène zodra die geladen is.
export default function Ingang() {
  const doos = useRef(null)
  const doek = useRef(null)
  const spel = useRef(null)
  const onderbreek = useRef(null)
  const [staat, zetStaat] = useState('beeld') // beeld, klaar
  const [uur] = useState(() => (typeof window === 'undefined' ? 'middag' : moment()))

  useEffect(() => {
    const el = doos.current
    const rustig = matchMedia('(prefers-reduced-motion: reduce)').matches
    let weg = false
    const toon = p => el.style.setProperty('--p', p.toFixed(5))
    const beweeg = (e) => {
      const r = doek.current.getBoundingClientRect()
      const lens = e.pointerType === 'mouse' && e.target === doek.current
      spel.current?.muis((e.clientX - r.x) / r.width, (e.clientY - r.y) / r.height, lens)
    }
    const eraf = () => spel.current?.weg()
    el.addEventListener('pointermove', beweeg)
    el.addEventListener('pointerleave', eraf)
    const kijk = new IntersectionObserver(([e]) => spel.current?.zicht(e.isIntersecting))
    kijk.observe(el)
    import('./tempel').then(({ maakTempel }) => (weg ? null : maakTempel(doek.current, { rustig, uur, toon }))).then((s) => {
      if (!s) return
      if (weg) return s.stop()
      spel.current = s
      s.scroll(0, true)
      zetStaat('klaar')
    }).catch(() => {}) // zonder WebGL blijft het beeld staan
    return () => {
      weg = true
      onderbreek.current?.()
      el.removeEventListener('pointermove', beweeg)
      el.removeEventListener('pointerleave', eraf)
      kijk.disconnect()
      spel.current?.stop()
      spel.current = null
    }
  }, [])

  // Zet de stap door de poort op p, van 0 (dicht) tot 1 (binnen).
  const zet = (p, meteen = true) => {
    if (spel.current) spel.current.scroll(p, meteen)
    else doos.current.style.setProperty('--p', p.toFixed(5))
  }

  // De deuren gaan open en je stapt naar binnen. Daarna sta je in het atrium.
  const binnen = () => {
    const rustig = matchMedia('(prefers-reduced-motion: reduce)').matches
    const doel = document.getElementById('atrium')
    const aankomen = () => {
      doel.scrollIntoView({ behavior: 'instant' })
      doel.focus({ preventScroll: true })
      zet(0)
    }
    if (rustig) return aankomen()
    onderbreek.current?.()
    doos.current.scrollIntoView({ behavior: 'instant' })
    const duur = milliseconden(doos.current, '--time-walk'), begin = performance.now()
    const luisteren = new AbortController()
    let frame
    const stop = () => {
      cancelAnimationFrame(frame)
      luisteren.abort()
      onderbreek.current = null
    }
    // Scrolt of tikt de bezoeker ondertussen, dan gaan de deuren rustig weer dicht.
    const breekAf = () => { stop(); zet(0, false) }
    onderbreek.current = stop
    for (const s of ['wheel', 'touchstart', 'keydown']) addEventListener(s, breekAf, { signal: luisteren.signal, passive: true })
    const stap = (nu) => {
      const t = Math.max(0, Math.min(1, (nu - begin) / duur))
      zet(t * t * (3 - 2 * t))
      if (t < 1) frame = requestAnimationFrame(stap)
      else {
        stop()
        if (document.startViewTransition) document.startViewTransition(aankomen)
        else aankomen()
      }
    }
    frame = requestAnimationFrame(stap)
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
          </div>
        </div>
      </div>
    </section>
  )
}
