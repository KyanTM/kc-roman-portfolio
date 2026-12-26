import { useEffect, useRef, useState } from 'react'
import { milliseconden } from './tijd'
import { useTekst } from './taal'

const rustig = () => matchMedia('(prefers-reduced-motion: reduce)').matches

// De poort uit Artrium: elk beeld van de schuif is een frame uit Unity
const AANTAL = 72
const DICHT = 38 // hier staat de poort recht en zijn de deuren nog toe
export function Ticketpoort() {
  const t = useTekst().ticketpoort
  const doos = useRef(null)
  const doek = useRef(null)
  const beelden = useRef([])
  const [stand, zetStand] = useState(DICHT)
  const [klaar, zetKlaar] = useState(false)
  const [fout, zetFout] = useState(false)
  const [poging, zetPoging] = useState(0)
  const loop = useRef(0)

  useEffect(() => {
    const kijk = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return
      kijk.disconnect()
      let n = 0
      beelden.current = Array.from({ length: AANTAL }, (_, i) => {
        const im = new Image()
        im.onload = () => { if (++n === AANTAL) speel() }
        im.onerror = () => zetFout(true)
        im.src = `/beeld/poort/${String(i).padStart(2, '0')}.webp`
        return im
      })
    }, { rootMargin: '300px' })
    const speel = () => {
      zetKlaar(true)
      if (rustig()) return
      const begin = performance.now()
      const duur = milliseconden(doos.current, '--time-ticket-frame')
      const f = (nu) => {
        const i = Math.min(DICHT, Math.max(0, Math.floor((nu - begin) / duur)))
        zetStand(i)
        if (i < DICHT) loop.current = requestAnimationFrame(f)
      }
      loop.current = requestAnimationFrame(f)
    }
    kijk.observe(doos.current)
    return () => {
      kijk.disconnect()
      cancelAnimationFrame(loop.current)
      for (const im of beelden.current) im.onload = im.onerror = null
    }
  }, [poging])

  useEffect(() => {
    const im = beelden.current[stand]
    if (!klaar || !im) return
    const c = doek.current.getContext('2d')
    // Links en rechts loopt de achtergrond door, zodat het beeld de hele breedte vult
    c.drawImage(im, 0, 0, 2, 570, 0, 0, 342, 570)
    c.drawImage(im, 757, 0, 2, 570, 1098, 0, 342, 570)
    c.drawImage(im, 340, 0, 760, 570)
  }, [stand, klaar])

  return (
    <figure className="ticketpoort" ref={doos}>
      <div className="podium">
        <img src={`/beeld/poort/${DICHT}.webp`} width="760" height="570" alt={t.alt} loading="lazy" hidden={klaar} />
        <canvas ref={doek} width="1440" height="570" hidden={!klaar} role="img" aria-label={t.canvas} />
      </div>
      {fout ? <div className="tekst">
        <p role="alert">{t.fout}</p>
        <button type="button" className="knop" onClick={() => { zetFout(false); zetPoging(p => p + 1) }}>{t.opnieuw}</button>
      </div> : <label>
        <span>{!klaar ? t.laden : stand < DICHT - 4 ? t.oprijzen : stand > AANTAL - 4 ? t.ingang : t.deuren}</span>
        <input type="range" min="0" max={AANTAL - 1} value={stand} disabled={!klaar} style={{ '--deel': `${(stand / (AANTAL - 1)) * 100}%` }} onChange={(e) => { cancelAnimationFrame(loop.current); zetStand(+e.target.value) }} />
      </label>}
      <figcaption>{t.uitleg}</figcaption>
    </figure>
  )
}

// Meerdere beelden in één kader, met een knop per beeld en een vergroting
export function Kijker({ beelden, uitleg }) {
  const t = useTekst().kijker
  const [nu, zetNu] = useState(0)
  const groot = useRef(null)
  const b = beelden[nu]
  return (
    <figure className="kijker">
      <button className="podium" type="button" onClick={() => groot.current.showModal()} aria-label={t.vergroot(b.naam)}>
        <img key={b.src} src={`/beeld/${b.src}.webp`} width={b.b} height={b.h} alt={b.alt} loading="lazy" />
      </button>
      <div className="keuze">
        {beelden.map((x, i) => <button key={x.src} type="button" aria-pressed={i === nu} onClick={() => zetNu(i)}>{x.naam}</button>)}
      </div>
      <dialog ref={groot} aria-label={b.naam} onClick={(e) => e.target === e.currentTarget && e.currentTarget.close()}>
        <img src={`/beeld/${b.src}.webp`} alt={b.alt} loading="lazy" />
        <button className="knop" type="button" onClick={() => groot.current.close()}>{t.sluit}</button>
      </dialog>
      {uitleg && <figcaption>{uitleg}</figcaption>}
    </figure>
  )
}

// Wat je in het beheer invult, verschijnt meteen in de winkel
export function Prijs() {
  const { prijs: t, bedrag, geld } = useTekst()
  const [tekst, zetTekst] = useState(() => bedrag(5.2))
  const n = Number(tekst.trim().replace(',', '.'))
  const goed = /^\d+(?:[,.]\d{0,2})?$/.test(tekst.trim()) && n <= 99.99
  const laatste = useRef(5.2)
  if (goed) laatste.current = n
  const stap = (d) => zetTekst(bedrag(laatste.current + d))
  return (
    <div className="prijs">
      <form onSubmit={(e) => e.preventDefault()}>
        <label htmlFor="tiramisu">{t.label}</label>
        <span className="veld">
          <button type="button" disabled={!goed || n < 0.1} onClick={() => stap(-0.1)} aria-label={t.minder}>−</button>
          <input id="tiramisu" inputMode="decimal" autoComplete="off" value={tekst} onChange={(e) => zetTekst(e.target.value)} aria-invalid={!goed} aria-describedby="prijsfout" />
          <button type="button" disabled={!goed || n > 99.89} onClick={() => stap(0.1)} aria-label={t.meer}>+</button>
        </span>
        <p id="prijsfout" role="alert">{goed ? '' : t.fout}</p>
      </form>
      <div className="dessert">
        <img src="/beeld/tiramisu.webp" width="376" height="286" alt={t.alt} loading="lazy" />
        <strong>Tiramisu</strong>
        <output htmlFor="tiramisu" key={laatste.current}>{geld(laatste.current)}</output>
      </div>
    </div>
  )
}

// Een afwezigheid hangt altijd aan een speler én een wedstrijd
export function Datamodel() {
  const t = useTekst().model
  const [wie, zetWie] = useState(0)
  const [wanneer, zetWanneer] = useState(0)
  const keuze = ([titel, ...opties], nu, zet) => (
    <fieldset>
      <legend>{titel}</legend>
      {opties.map((o, i) => <button key={i} type="button" aria-pressed={i === nu} onClick={() => zet(i)}>{o}</button>)}
    </fieldset>
  )
  return (
    <div className="model">
      {keuze(t.wie, wie, zetWie)}
      {keuze(t.wanneer, wanneer, zetWanneer)}
      <div className="koppel" role="status">
        <strong>{t.kop}</strong>
        <span>{t.zin(t.wie[wie + 1], t.wanneer[wanneer + 1])}</span>
      </div>
    </div>
  )
}
