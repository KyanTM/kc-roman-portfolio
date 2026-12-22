import { useEffect, useRef, useState } from 'react'
import Mozaiek from './Tableau'
import { maakOpgraving, romeins } from './vesuvius'

// Het hondenmozaïek ligt onder de as van de Vesuvius. In de HTML ligt het gewoon bloot:
// zonder JavaScript, zonder WebGL of met minder beweging komt er geen as.
const BREED = 860, HOOG = 1040
const TWIJGEN = [-34, -27, -21, -15, -9, -3, 3, 9, 15, 21, 27, 34]

// Een scopa: een bundel twijgen met een bronzen band errond
function Bezem({ ref }) {
  return (
    <svg ref={ref} className="bezem" viewBox="-50 -30 100 190" aria-hidden="true">
      <path className="schaduw" d="M-40 -8 L48 -2 L20 66 L18 158 L8 158 L-2 66 Z" />
      <path className="steel" d="M-5 62 L-4 150 Q0 157 4 150 L5 62 Z" />
      <path className="bundel" d="M-37 -16 Q0 -27 37 -16 Q29 30 12 66 L-12 66 Q-29 30 -37 -16 Z" />
      {TWIJGEN.map((x, i) => <path key={x} className={i % 2 ? 'twijg licht' : 'twijg'} d={`M${x * 0.3} 66 Q${x * 0.8} 30 ${x * 1.08} ${-22 + (i * 7) % 11 + Math.abs(x) * 0.12}`} />)}
      <path className="band" d="M-15 50 Q0 56 15 50 L12.5 61 Q0 66 -12.5 61 Z M-12 65 Q0 70 12 65 L9 74 Q0 78 -9 74 Z" />
    </svg>
  )
}

export default function Opgraving() {
  const put = useRef(null), doek = useRef(null), bezem = useRef(null), spel = useRef(null)
  // bloot: gewoon het mozaïek. as: je kan vegen. vrij: opgegraven, er kan opnieuw as op.
  const [staat, zetStaat] = useState('bloot')
  const [deel, zetDeel] = useState(0)
  const [bezig, zetBezig] = useState(false)

  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) return
    const el = put.current
    const leeg = sessionStorage.getItem('opgraving') === 'vrij'
    let kijk
    const dichtbij = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return
      dichtbij.disconnect()
      const canvas = document.createElement('canvas')
      canvas.setAttribute('aria-hidden', 'true')
      doek.current.append(canvas)
      spel.current = maakOpgraving({
        canvas, vak: el, bezem: bezem.current, hoog: HOOG / BREED, leeg, opDeel: zetDeel,
        opVrij: () => { sessionStorage.setItem('opgraving', 'vrij'); zetStaat('vrij'); zetBezig(false) },
      })
      if (!spel.current) return canvas.remove()
      canvas.addEventListener('webglcontextlost', () => { if (canvas.isConnected) { canvas.remove(); zetStaat('bloot') } })
      zetStaat(leeg ? 'vrij' : 'as')
      kijk = new IntersectionObserver(([z]) => { if (z.isIntersecting) { kijk.disconnect(); spel.current?.ogen() } }, { threshold: 0.55 })
      if (!leeg) kijk.observe(el)
    }, { rootMargin: '900px' })
    dichtbij.observe(el)
    return () => {
      dichtbij.disconnect()
      kijk?.disconnect()
      spel.current?.stop()
      spel.current = null
      doek.current?.replaceChildren()
    }
  }, [])

  const klik = () => {
    // Op een laag scherm staat het mozaïek deels boven de knop uit beeld. Breng het terug, zodat je ziet wat er gebeurt.
    const r = put.current.getBoundingClientRect()
    if (r.top < 0 || r.bottom > innerHeight) put.current.scrollIntoView({ behavior: 'smooth', block: r.height > innerHeight ? 'start' : 'center' })
    if (staat === 'as') { zetBezig(true); spel.current.veegAlles() } else {
      sessionStorage.removeItem('opgraving')
      zetStaat('as')
      spel.current.strooi()
    }
  }
  const telt = staat === 'as'
  return (
    <figure className="opgraving" data-staat={staat}>
      <div className="put" ref={put}>
        <Mozaiek naam="hond" breed={BREED} hoog={HOOG} gelegd alt="Mozaïek van een zwarte hond met rechtopstaande oren. Eronder staat Cave canem, pas op voor de hond." />
        <div className="as" ref={doek} />
        <Bezem ref={bezem} />
      </div>
      <figcaption className="tafel">
        <div aria-hidden={telt || undefined}>
          <strong>{!telt ? 'Cave canem' : deel ? romeins(deel) : 'Nihil'}</strong>
          <span>{!telt ? 'Pas op voor de hond' : deel ? `${deel} procent is vrij` : 'Er is nog niets vrij'}</span>
        </div>
      </figcaption>
      {staat !== 'bloot' && <button type="button" className="knop stil" aria-disabled={bezig || undefined} onClick={() => !bezig && klik()}>{telt ? 'Veeg alle as weg' : 'Strooi er opnieuw as over'}</button>}
      <p className="voorlezen" role="status">{staat === 'vrij' ? 'De as is weg. Het mozaïek van de hond ligt vrij.' : ''}</p>
    </figure>
  )
}
