import { createFileRoute } from '@tanstack/react-router'
import { useState } from 'react'
import Mozaiek from '../Tableau'
import { kanoniek } from '../adres'

export const Route = createFileRoute('/contact')({
  head: () => ({ meta: [{ title: 'Contact | Kyan Collier' }, { name: 'description', content: 'Neem contact op met Kyan Collier.' }], links: [kanoniek('/contact')] }),
  component: Contact,
})
const ADRES = 'contact@kyancollier.be'

function Contact() {
  const [melding, zetMelding] = useState('')
  const kopieer = async () => {
    try {
      await navigator.clipboard.writeText(ADRES)
      zetMelding('Het adres is gekopieerd.')
    } catch {
      getSelection().selectAllChildren(document.querySelector('.adres'))
      zetMelding('Kopiëren lukte niet. Het adres is geselecteerd, zodat je het zelf kan kopiëren.')
    }
  }
  return (
    <section className="vertrek contact" data-vertrek="rood">
      <div className="tekst">
        <h1>Klop gerust aan</h1>
        <p className="lead">Heb je een vraag over mijn werk of wil je kennismaken voor een stage? Stuur me dan een mail.</p>
        <a className="adres" href={`mailto:${ADRES}`}>{ADRES}</a>
        <button className="knop" type="button" onClick={kopieer}>Kopieer het adres</button>
        <p role="status">{melding}</p>
        <ul className="links">
          <li><a href="https://github.com/KyanTM">GitHub</a></li>
          <li><a href="https://www.linkedin.com/in/kyan-collier/">LinkedIn</a></li>
        </ul>
      </div>
      <Mozaiek naam="kyan" breed={700} hoog={933} alt="Mozaïek van Kyan met een grijs-witte chihuahua op de arm" eerst className="portret" />
    </section>
  )
}
