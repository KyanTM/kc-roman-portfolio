import { useCallback, useEffect, useRef, useState } from 'react'
import Dicht from './Dicht'
import { MUUR, ontpak, tekenMozaiek } from './mozaiek'
import { beheer, mijne, stopBeheer, vanTekst, vraagMuur, zetMijne } from './muurdata'

const rustig = () => matchMedia('(prefers-reduced-motion: reduce)').matches

// Haalt het mozaïek op zodra het portret in beeld komt en legt dan de steentjes
function Portret({ id, naam }) {
  const doek = useRef(null)
  const [mis, zetMis] = useState(false)
  useEffect(() => {
    const c = doek.current
    if (!c) return
    let loop = 0, weg = false
    const voeg = getComputedStyle(c).getPropertyValue('--color-grout')
    const ctx = c.getContext('2d')
    ctx.fillStyle = voeg
    ctx.fillRect(0, 0, c.width, c.height)
    const leg = async () => {
      let m
      try { m = ontpak(vanTekst((await vraagMuur(`/${id}`)).steentjes)) } catch { if (!weg) zetMis(true); return }
      if (weg) return
      const begin = performance.now()
      let i = 0
      const stap = (nu) => {
        const tot = rustig() ? m.n : Math.min(m.n, Math.max(1, Math.round(m.n * (nu - begin) / 1400)))
        if (tot > i) tekenMozaiek(ctx, m, c.width / m.w, i ? null : voeg, i, tot)
        i = Math.max(i, tot)
        if (i < m.n) loop = requestAnimationFrame(stap)
      }
      loop = requestAnimationFrame(stap)
    }
    const kijk = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return
      kijk.disconnect()
      leg()
    }, { threshold: 0.2 })
    kijk.observe(c)
    return () => { weg = true; kijk.disconnect(); cancelAnimationFrame(loop) }
  }, [id, mis])
  if (mis) return <div className="mislukt"><button className="knop stil" type="button" onClick={() => zetMis(false)}>Laad opnieuw</button></div>
  return <canvas ref={doek} width={MUUR.w * 1.5} height={MUUR.h * 1.5} role="img" aria-label={naam ? `Mozaïek van ${naam}` : 'Mozaïek van een bezoeker'} />
}

export default function Muur({ nieuw }) {
  const [staat, zetStaat] = useState('laden') // laden, klaar, fout
  const [bezoekers, zetBezoekers] = useState([])
  const [melding, zetMelding] = useState('')
  const [baas, zetBaas] = useState('') // mijn beheersleutel, leeg bij een gewone bezoeker
  const lijst = useRef(null)
  const kop = useRef(null)

  const laad = useCallback(async () => {
    zetStaat('laden')
    zetMelding('')
    const eigen = mijne()
    try {
      const hangt = await vraagMuur()
      // Van mijn eigen mozaïeken hou ik alleen bij wat er nog hangt
      const rest = await Promise.all(eigen.filter((e) => !hangt.some((h) => h.id === e.id)).map(async (e) => ({ ...e, ...(await vraagMuur(`/${e.id}`, { cache: 'no-store' })) })))
      const weg = rest.filter((r) => !r.hangt).map((r) => r.id)
      if (weg.length) zetMijne(mijne().filter((e) => !weg.includes(e.id)))
      zetBezoekers(hangt.map((h) => ({ ...h, sleutel: eigen.find((e) => e.id === h.id)?.sleutel })))
      zetStaat('klaar')
    } catch { zetStaat('fout') }
  }, [])
  useEffect(() => { laad() }, [laad, nieuw])
  useEffect(() => {
    const kijk = () => zetBaas(beheer())
    kijk()
    addEventListener('hashchange', kijk)
    return () => removeEventListener('hashchange', kijk)
  }, [])
  useEffect(() => {
    if (!nieuw || staat !== 'klaar') return
    const el = lijst.current.querySelector(`[data-id="${nieuw}"]`)
    el?.focus({ preventScroll: true })
    el?.scrollIntoView({ block: 'center', behavior: rustig() ? 'auto' : 'smooth' })
  }, [nieuw, staat])

  const haalWeg = async ({ id, naam, sleutel }) => {
    if (!sleutel && !confirm(`Haal je het mozaïek van ${naam || 'deze bezoeker'} voorgoed weg?`)) return
    try {
      await vraagMuur(`/${id}`, { method: 'DELETE', headers: { 'x-sleutel': sleutel ?? '', 'x-beheer': baas } })
      zetMijne(mijne().filter((e) => e.id !== id))
      zetBezoekers((l) => l.filter((e) => e.id !== id))
      zetMelding('Het mozaïek is weggehaald.')
      kop.current.focus()
    } catch (e) { zetMelding(e.dicht ? 'Weghalen lukt nu niet, want de muur is niet bereikbaar. Probeer het zo meteen opnieuw.' : e.message) }
  }

  return (
    <section className="vertrek muur" id="muur" data-vertrek="rood" aria-labelledby="muurkop">
      <div className="tekst">
        <h2 id="muurkop" ref={kop} tabIndex={-1}>De muur van bezoekers</h2>
        <p className="lead">Rijke Romeinen bewaarden portretten van hun familie in het atrium. Hier hangen mijn bezoekers.</p>
      </div>
      <ul className="portretten" ref={lijst}>
        <li className="portret">
          <img src="/mozaiek/kyan.webp" width="1200" height="1599" loading="lazy" alt="Mozaïek van Kyan met een chihuahua" />
          <p>Kyan</p>
        </li>
        {bezoekers.map((b) => (
          <li className="portret" key={b.id} data-id={b.id} tabIndex={-1}>
            <Portret id={b.id} naam={b.naam} />
            <p>{b.naam || 'Een bezoeker'}</p>
            {(b.sleutel || baas) && <button className="knop stil" type="button" onClick={() => haalWeg(b)}>Haal weg</button>}
          </li>
        ))}
        {staat === 'klaar' && <li className="portret vrij"><div><p>Hier is nog plaats voor jou.</p></div></li>}
      </ul>
      <div className="muurstatus" role="status">
        {staat === 'laden' && <p>De portretten worden opgehangen…</p>}
        {staat === 'fout' && <Dicht>De andere portretten zie je straks weer. Een mozaïek maken en bewaren lukt wel.</Dicht>}
        {melding && <p>{melding}</p>}
      </div>
      {baas && <div className="knoppen"><button className="knop stil" type="button" onClick={() => { stopBeheer(); zetBaas('') }}>Stop met beheren</button></div>}
      {staat === 'fout' && <div className="knoppen"><button className="knop stil" type="button" onClick={laad}>Probeer opnieuw</button></div>}
    </section>
  )
}
