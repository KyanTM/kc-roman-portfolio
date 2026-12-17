import { useEffect, useRef, useState } from 'react'

const rustig = () => matchMedia('(prefers-reduced-motion: reduce)').matches

// De poort uit Artrium: elk beeld van de schuif is een frame uit Unity
const AANTAL = 72
const DICHT = 38 // hier staat de poort recht en zijn de deuren nog toe
export function Ticketpoort() {
  const doos = useRef(null)
  const doek = useRef(null)
  const beelden = useRef([])
  const [stand, zetStand] = useState(DICHT)
  const [klaar, zetKlaar] = useState(false)
  const loop = useRef(0)

  useEffect(() => {
    const kijk = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return
      kijk.disconnect()
      let n = 0
      beelden.current = Array.from({ length: AANTAL }, (_, i) => {
        const im = new Image()
        im.onload = () => { if (++n === AANTAL) speel() }
        im.src = `/beeld/poort/${String(i).padStart(2, '0')}.webp`
        return im
      })
    }, { rootMargin: '300px' })
    const speel = () => {
      zetKlaar(true)
      if (rustig()) return
      const begin = performance.now()
      const f = (nu) => {
        const i = Math.min(DICHT, Math.floor((nu - begin) / 62))
        zetStand(i)
        if (i < DICHT) loop.current = requestAnimationFrame(f)
      }
      loop.current = requestAnimationFrame(f)
    }
    kijk.observe(doos.current)
    return () => { kijk.disconnect(); cancelAnimationFrame(loop.current) }
  }, [])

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
        <img src={`/beeld/poort/${DICHT}.webp`} width="760" height="570" alt="De tempelpoort staat op het ticket" loading="lazy" hidden={klaar} />
        <canvas ref={doek} width="1440" height="570" hidden={!klaar} role="img" aria-label="De tempelpoort rijst op uit het ticket" />
      </div>
      <label>
        <span>{stand < DICHT - 4 ? 'Schuif om de poort te laten oprijzen' : stand > AANTAL - 4 ? 'Je staat aan de ingang' : 'Schuif verder en de deuren gaan open'}</span>
        <input type="range" min="0" max={AANTAL - 1} value={stand} disabled={!klaar} style={{ '--deel': `${(stand / (AANTAL - 1)) * 100}%` }} onChange={(e) => { cancelAnimationFrame(loop.current); zetStand(+e.target.value) }} />
      </label>
      <figcaption>Richt je gsm op het ticket en de poort bouwt zichzelf op.</figcaption>
    </figure>
  )
}

// Meerdere beelden in één kader, met een knop per beeld en een vergroting
export function Kijker({ beelden }) {
  const [nu, zetNu] = useState(0)
  const groot = useRef(null)
  const b = beelden[nu]
  return (
    <figure className="kijker">
      <button className="podium" type="button" onClick={() => groot.current.showModal()} aria-label={`Vergroot: ${b.naam}`}>
        <img key={b.src} src={`/beeld/${b.src}.webp`} width={b.b} height={b.h} alt={b.alt} loading="lazy" />
      </button>
      <div className="keuze">
        {beelden.map((x, i) => <button key={x.src} type="button" aria-pressed={i === nu} onClick={() => zetNu(i)}>{x.naam}</button>)}
      </div>
      <dialog ref={groot} aria-label={b.naam} onClick={(e) => e.target === e.currentTarget && e.currentTarget.close()}>
        <img src={`/beeld/${b.src}.webp`} alt={b.alt} loading="lazy" />
        <button className="knop" type="button" onClick={() => groot.current.close()}>Sluiten</button>
      </dialog>
    </figure>
  )
}

// Wat je in het beheer invult, verschijnt meteen in de winkel
export function Prijs() {
  const [tekst, zetTekst] = useState('5,20')
  const n = Number(tekst.trim().replace(',', '.'))
  const goed = tekst.trim() !== '' && n >= 0 && n < 100
  const laatste = useRef(5.2)
  if (goed) laatste.current = n
  const toon = (v) => v.toFixed(2).replace('.', ',')
  const stap = (d) => zetTekst(toon(Math.min(99.9, Math.max(0, laatste.current + d))))
  return (
    <div className="prijs">
      <form onSubmit={(e) => e.preventDefault()}>
        <label htmlFor="tiramisu">Prijs in het beheer</label>
        <span className="veld">
          <button type="button" onClick={() => stap(-0.1)} aria-label="10 cent minder">−</button>
          <input id="tiramisu" inputMode="decimal" autoComplete="off" value={tekst} onChange={(e) => zetTekst(e.target.value)} aria-invalid={!goed} aria-describedby="prijsfout" />
          <button type="button" onClick={() => stap(0.1)} aria-label="10 cent meer">+</button>
        </span>
        <p id="prijsfout" role="alert">{goed ? '' : 'Vul een prijs in tussen 0 en 99,99 euro.'}</p>
      </form>
      <div className="dessert">
        <img src="/beeld/tiramisu.webp" width="376" height="286" alt="Een stuk tiramisu" loading="lazy" />
        <strong>Tiramisu</strong>
        <output htmlFor="tiramisu" key={laatste.current}>€ {toon(laatste.current)}</output>
      </div>
    </div>
  )
}

// Een afwezigheid hangt altijd aan een speler én een wedstrijd
export function Datamodel() {
  const [wie, zetWie] = useState('Speler 7')
  const [wanneer, zetWanneer] = useState('27 november')
  const keuze = (titel, opties, nu, zet) => (
    <fieldset>
      <legend>{titel}</legend>
      {opties.map((o) => <button key={o} type="button" aria-pressed={o === nu} onClick={() => zet(o)}>{o}</button>)}
    </fieldset>
  )
  return (
    <div className="model">
      {keuze('Wie is er afwezig?', ['Speler 7', 'Speler 10'], wie, zetWie)}
      {keuze('Voor welke wedstrijd?', ['27 november', '4 december'], wanneer, zetWanneer)}
      <div className="koppel" role="status">
        <strong>Afwezigheid</strong>
        <span>{wie} is er niet op {wanneer}</span>
      </div>
    </div>
  )
}
