import { createFileRoute } from '@tanstack/react-router'
import { useState } from 'react'
import Mozaiek from '../../Tableau'
import { hoofd } from '../../adres'
import { tekst, useTekst } from '../../taal'

export const Route = createFileRoute('/{-$taal}/contact')({
  head: ({ params }) => hoofd(params.taal, '/contact', tekst(params.taal).contact),
  component: Contact,
})
const ADRES = 'contact@kyancollier.be'

function Contact() {
  const t = useTekst().contact
  const [melding, zetMelding] = useState('') // gelukt, mislukt
  const kopieer = async () => {
    try {
      await navigator.clipboard.writeText(ADRES)
      zetMelding('gelukt')
    } catch {
      getSelection().selectAllChildren(document.querySelector('.adres'))
      zetMelding('mislukt')
    }
  }
  return (
    <section className="vertrek contact" data-vertrek="rood">
      <div className="tekst">
        <h1>{t.kop}</h1>
        <p className="lead">{t.lead}</p>
        <a className="adres" href={`mailto:${ADRES}`}>{ADRES}</a>
        <button className="knop" type="button" onClick={kopieer}>{t.knop}</button>
        <p role="status">{t[melding]}</p>
        <ul className="links">
          <li><a href="https://github.com/KyanTM">GitHub</a></li>
          <li><a href="https://www.linkedin.com/in/kyan-collier/">LinkedIn</a></li>
        </ul>
      </div>
      <Mozaiek naam="kyan" breed={700} hoog={933} alt={t.portret} eerst className="portret" />
    </section>
  )
}
