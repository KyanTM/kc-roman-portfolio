import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import Dicht from './Dicht'
import { MUUR, pak, tekenMozaiek } from './mozaiek'
import { mijne, naarTekst, vraagMuur, zetMijne } from './muurdata'
import { LIMIET } from './muurvelden'
import { useTekst } from './taal'

// Kleinere steentjes bewaren de details in het midden van de uitsnede.
const fijn = () => Uint8Array.from({ length: MUUR.w * MUUR.h }, (_, i) => {
  const x = (i % MUUR.w) / MUUR.w - 0.5, y = Math.floor(i / MUUR.w) / MUUR.h - 0.45
  return (x / 0.36) ** 2 + (y / 0.36) ** 2 < 1 ? 255 : 0
})

const doekVan = (width, height) => Object.assign(document.createElement('canvas'), { width, height })

// Snijdt een staand stuk uit de foto
function snij(bron, { zoom, x, y }) {
  const heel = doekVan(bron.width, bron.height)
  heel.getContext('2d').putImageData(bron, 0, 0)
  const breed = Math.min(bron.width, bron.height * MUUR.w / MUUR.h) / (1 + zoom / 40)
  const hoog = breed * MUUR.h / MUUR.w
  const ctx = doekVan(MUUR.w, MUUR.h).getContext('2d', { willReadFrequently: true })
  ctx.fillStyle = getComputedStyle(document.documentElement).getPropertyValue('--color-plaster')
  ctx.fillRect(0, 0, MUUR.w, MUUR.h)
  ctx.drawImage(heel, (bron.width - breed) * x / 100, (bron.height - hoog) * y / 100, breed, hoog, 0, 0, MUUR.w, MUUR.h)
  return ctx.getImageData(0, 0, MUUR.w, MUUR.h).data
}

export default function Ophangen({ bron, sluit, klaar }) {
  const { ophangen: t, muurfout } = useTekst()
  const venster = useRef(null)
  const doek = useRef(null)
  const mozaiek = useRef(null)
  const [beeld, zetBeeld] = useState({ zoom: 0, x: 50, y: 35 })
  const [naam, zetNaam] = useState('')
  const [rol, zetRol] = useState('')
  const [reden, zetReden] = useState('')
  const [akkoord, zetAkkoord] = useState(false)
  const [staat, zetStaat] = useState('leggen') // leggen, klaar, versturen
  const [fout, zetFout] = useState('')
  const [dicht, zetDicht] = useState(false) // de muur is niet bereikbaar

  // Sluit het venster voor het van de pagina verdwijnt, dan gaat de focus terug naar de knop
  useLayoutEffect(() => {
    const v = venster.current
    if (!v.open) v.showModal()
    return () => v.close()
  }, [])

  useEffect(() => {
    let werker
    zetStaat('leggen')
    const wacht = setTimeout(() => {
      const mis = () => zetFout(t.leggen)
      werker = new Worker(new URL('./legger.worker.js', import.meta.url), { type: 'module' })
      werker.onerror = mis
      werker.onmessage = ({ data: d }) => {
        if (d.fout) return mis()
        if (!d.mozaiek) return
        werker.terminate()
        mozaiek.current = d.mozaiek
        const c = doek.current
        tekenMozaiek(c.getContext('2d'), d.mozaiek, c.width / MUUR.w, getComputedStyle(c).getPropertyValue('--color-grout'))
        zetFout('')
        zetStaat('klaar')
      }
      werker.postMessage({ beeld: { data: snij(bron, beeld), width: MUUR.w, height: MUUR.h }, opties: { steen: 8.5, deel: 0.14, mengsel: 0.45, fijn: fijn() } })
    }, 120)
    return () => { clearTimeout(wacht); werker?.terminate() }
  }, [bron, beeld])

  const hang = async (e) => {
    e.preventDefault()
    if (staat !== 'klaar') return
    if (!akkoord) return zetFout(t.vinkEerst)
    zetFout('')
    zetDicht(false)
    zetStaat('versturen')
    const steentjes = naarTekst(pak(mozaiek.current))
    try {
      const { id, sleutel } = await vraagMuur('', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ naam, rol, reden, akkoord, steentjes }),
      })
      zetMijne([{ id, sleutel }, ...mijne()])
      klaar(id)
    } catch (e) {
      if (e.dicht) zetDicht(true)
      else zetFout(muurfout[e.code] ?? e.message)
      zetStaat('klaar')
    }
  }
  const schuif = (sleutel, tekst) => (
    <label>
      <span>{tekst}</span>
      <input type="range" min="0" max="100" value={beeld[sleutel]} style={{ '--deel': `${beeld[sleutel]}%` }} onChange={(e) => zetBeeld({ ...beeld, [sleutel]: +e.target.value })} disabled={staat === 'versturen'} />
    </label>
  )

  return (
    <dialog className="ophangen" ref={venster} aria-labelledby="ophangkop" onCancel={(e) => { e.preventDefault(); if (staat !== 'versturen') sluit() }}>
      <h2 id="ophangkop">{t.kop}</h2>
      <div className="uitsnede">
        <canvas ref={doek} width={MUUR.w * 2} height={MUUR.h * 2} role="img" aria-label={t.voorbeeld} />
        {schuif('zoom', t.dichterbij)}
        {schuif('x', t.opzij)}
        {schuif('y', t.omlaag)}
      </div>
      <form onSubmit={hang} noValidate>
        <fieldset disabled={staat === 'versturen'}>
          <legend>{t.vrij}</legend>
          <label>
            <span>{t.naam}</span>
            <input className="invoer" name="naam" type="text" maxLength={LIMIET.naam} autoComplete="off" value={naam} onChange={(e) => zetNaam(e.target.value)} />
          </label>
          <label>
            <span>{t.rol}</span>
            <input className="invoer" name="rol" type="text" maxLength={LIMIET.rol} autoComplete="off" value={rol} onChange={(e) => zetRol(e.target.value)} />
          </label>
          <label>
            <span className="bezoekreden">
              <span id="bezoekvraag">{t.reden}</span>
              <span className="klein" id="tekens">{reden.length} / {LIMIET.reden}</span>
            </span>
            <textarea className="invoer" name="reden" rows={2} maxLength={LIMIET.reden} aria-labelledby="bezoekvraag" aria-describedby="tekens" value={reden} onChange={(e) => zetReden(e.target.value)} />
          </label>
        </fieldset>
        <label className="vink">
          <input type="checkbox" required disabled={staat === 'versturen'} checked={akkoord} aria-describedby="ophangfout" aria-invalid={!!fout && !akkoord} onChange={(e) => { zetAkkoord(e.target.checked); zetFout('') }} />
          <span>{t.akkoord}</span>
        </label>
        <p className="klein">{t.klein}</p>
        <p className="foutregel" id="ophangfout" role="alert">{fout}</p>
        {dicht && <div role="alert"><Dicht>{t.dicht}</Dicht></div>}
        <div className="knoppen">
          <button className="knop" type="submit" disabled={staat !== 'klaar'}>{staat === 'versturen' ? t.bezig : dicht ? t.opnieuw : t.hang}</button>
          <button className="knop stil" type="button" onClick={sluit} disabled={staat === 'versturen'}>{t.sluit}</button>
        </div>
      </form>
    </dialog>
  )
}
