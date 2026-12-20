import { useEffect, useRef, useState } from 'react'
import { beeld, moment } from './uur'
import { milliseconden } from './tijd'
import { breek } from './scherven'

// Kiest het vaste beeld van het juiste uur nog voor de pagina getoond wordt
const kies = `(()=>{const m=(${moment})();if(m!=='middag')for(const e of document.currentScript.previousElementSibling.children){const k=e.srcset?'srcset':'src';e.setAttribute(k,e.getAttribute(k).replace('.webp','-'+m+'.webp'))}})()`

// Het intro verschijnt één keer per bezoek, als je de site op de startpagina laadt.
// Zonder JavaScript of met minder beweging zie je meteen de startpagina.
const intro = `(()=>{try{if(sessionStorage.getItem('intro')||matchMedia('(prefers-reduced-motion: reduce)').matches)return;sessionStorage.setItem('intro','gezien')}catch(e){return}document.documentElement.dataset.intro=''})()`

// Hoe ver je door de zuilengang vliegt: vlak voor de laatste boog
const EIND = 0.83

// Alles op de pagina behalve het intro en het menu
const achter = (el) => [...el.parentElement.children, document.querySelector('.voet')].filter((e) => e && e !== el)

// Of het intro in dit bezoek nog moet verschijnen. Het script hierboven beslist dat bij het laden.
let actief = null
let open = 0

// De ingang: mijn poort als intro over de startpagina, met de 3D-scène zodra die geladen is.
export default function Ingang() {
  const doos = useRef(null)
  const doek = useRef(null)
  const scherven = useRef(null)
  const spel = useRef(null)
  const [staat, zetStaat] = useState('beeld') // beeld, klaar, binnen
  const [toon, zetToon] = useState(true)
  const [uur] = useState(() => (typeof window === 'undefined' ? 'middag' : moment()))

  // Sluit het intro, dan ruimt dit effect alles op: de scène, de tegenhouders en het kenmerk op <html>.
  useEffect(() => {
    if (!toon) return
    if (actief === null) actief = 'intro' in document.documentElement.dataset
    if (!actief) return zetToon(false)
    document.documentElement.dataset.intro = ''
    open++
    const el = doos.current
    const rustig = matchMedia('(prefers-reduced-motion: reduce)').matches
    let weg = false
    const verborgen = achter(el)
    for (const e of verborgen) e.inert = true
    const zetP = p => el.style.setProperty('--p', p.toFixed(5))
    const beweeg = (e) => {
      const r = doek.current.getBoundingClientRect()
      const lens = e.pointerType === 'mouse' && e.target === doek.current
      spel.current?.muis((e.clientX - r.x) / r.width, (e.clientY - r.y) / r.height, lens)
    }
    const eraf = () => spel.current?.weg()
    el.addEventListener('pointermove', beweeg)
    el.addEventListener('pointerleave', eraf)
    import('./tempel').then(({ maakTempel }) => (weg ? null : maakTempel(doek.current, { rustig, uur, toon: zetP }))).then((s) => {
      if (!s) return
      if (weg) return s.stop()
      spel.current = s
      s.scroll(0, true)
      zetStaat((nu) => (nu === 'beeld' ? 'klaar' : nu))
    }).catch(() => {}) // zonder WebGL blijft het beeld staan
    return () => {
      weg = true
      open--
      // Ga je via het menu weg, dan is het intro voorbij. (React kan het effect ook meteen opnieuw starten.)
      setTimeout(() => { if (!open) { actief = false; delete document.documentElement.dataset.intro } })
      for (const e of verborgen) e.inert = false
      el.removeEventListener('pointermove', beweeg)
      el.removeEventListener('pointerleave', eraf)
      spel.current?.stop()
      spel.current = null
    }
  }, [toon])

  // Het intro verdwijnt en je staat bovenaan de startpagina.
  const sluit = (vervagen = true) => {
    const klaar = () => {
      actief = false
      delete document.documentElement.dataset.intro
      for (const e of achter(doos.current)) e.inert = false
      zetToon(false)
      scrollTo(0, 0)
      const kop = document.querySelector('main h1')
      kop?.setAttribute('tabindex', '-1')
      kop?.focus({ preventScroll: true })
    }
    if (vervagen && document.startViewTransition) document.startViewTransition(klaar)
    else klaar()
  }

  // De deuren gaan open, je stapt naar binnen en vliegt door de zuilengang.
  // Vlak voor de laatste boog wordt het beeld een mozaïek dat uiteenvalt, en daarachter ligt de startpagina.
  const binnen = () => {
    if (staat === 'binnen') return
    zetStaat('binnen')
    const el = doos.current
    const deur = milliseconden(el, '--time-walk'), vlucht = milliseconden(el, '--time-flight'), begin = performance.now()
    const glad = (t) => t * t * (3 - 2 * t)
    const stap = (nu) => {
      const t = nu - begin
      const p = glad(Math.min(1, t / deur))
      // De vlucht vertrekt al terwijl de camera nog door de deur stapt
      const v = Math.max(0, Math.min(1, (t - deur * 0.85) / vlucht))
      const vv = v * v * (3 - 2 * v)
      if (spel.current) { spel.current.scroll(p, true); spel.current.vlieg(vv * EIND) }
      else { el.style.setProperty('--p', p.toFixed(5)); el.style.setProperty('--v', vv.toFixed(5)) }
      if (v < 1) return requestAnimationFrame(stap)
      if (!spel.current) return sluit()
      const beeld = spel.current.kiek()
      el.dataset.breekt = ''
      breek(scherven.current, beeld).then(() => sluit(false))
    }
    requestAnimationFrame(stap)
  }

  if (!toon) return null
  return (
    <>
      <script dangerouslySetInnerHTML={{ __html: intro }} />
      <section className="ingang" data-vertrek="rood" data-staat={staat} ref={doos} aria-labelledby="welkom">
        <div className="toneel">
          <picture>
            <source media="(max-aspect-ratio: 95/100)" srcSet={beeld('ingang-gsm', uur)} suppressHydrationWarning />
            <img className="stil" src={beeld('ingang', uur)} suppressHydrationWarning alt="Een witte tempelpoort met rode deuren tegen een rode, beschilderde muur. Op het fries staat Kyan Collier." fetchPriority="high" />
          </picture>
          <script dangerouslySetInnerHTML={{ __html: kies }} />
          <canvas ref={doek} aria-hidden="true" />
          <canvas className="scherven" ref={scherven} aria-hidden="true" />
          <div className="welkom">
            <h2 id="welkom">Ik ben Kyan. Achter deze poort zit wat ik maak.</h2>
            <p>Deze tempel modelleerde ik voor Artrium, mijn favoriete project.</p>
            <div className="knoppen">
              <button className="knop" type="button" onClick={binnen} disabled={staat === 'binnen'}>Open de poort</button>
            </div>
          </div>
        </div>
      </section>
    </>
  )
}
