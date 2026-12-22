import { createFileRoute } from '@tanstack/react-router'
import { kanoniek } from '../adres'

export const Route = createFileRoute('/cv')({
  head: () => ({ meta: [{ title: 'Cv | Kyan Collier' }, { name: 'description', content: 'De opleiding en kennis van Kyan Collier.' }], links: [kanoniek('/cv')] }),
  component: Cv,
})

const PALEN = [
  ['MMXVIII', '2018', 'Latijn-Wiskunde', 'Heilig-Hartcollege in Heist-op-den-Berg'],
  ['MMXXIV', '2024', 'Toegepaste Informatica', 'Thomas More in Geel, richting Application Development & AI'],
  ['MMXXVII', '2027', 'Afstuderen', 'Dat is toch het plan'],
]
const KENNIS = [
  ['Web', 'React, JavaScript, HTML, CSS en de TALL‑stack'],
  ['Backend', '.NET, Entity Framework Core en REST API’s'],
  ['Data', 'SQL en relationele databanken'],
  ['Programmeren', 'C#, Java en Python'],
  ['Samenwerken', 'Git, Scrum, Figma en softwaremodellering'],
  ['Spreken', 'Nederlands, Engels en Frans'],
]

function Cv() {
  return (
    <>
      <section className="vertrek weg" data-vertrek="oker">
        <div className="tekst">
          <h1>Mijn weg tot nu toe</h1>
          <p className="lead">Langs een Romeinse weg stond er elke mijl een paal, zodat je wist hoe ver je al was.</p>
          <a className="knop" href="/Kyan-Collier-CV-2026.pdf" download>Download mijn cv (pdf)</a>
        </div>
        <ol className="palen">
          {PALEN.map(([romeins, jaar, wat, waar]) => (
            <li key={jaar}>
              <div className="paal"><img src="/beeld/mijlpaal.webp" width="500" height="1050" alt="" /><span aria-hidden="true">{romeins}</span></div>
              <div><strong>{jaar}</strong><h2>{wat}</h2><p>{waar}</p></div>
            </li>
          ))}
        </ol>
      </section>
      <section className="vertrek" data-vertrek="pleister">
        <h2>Waar ik mee werk</h2>
        <dl className="kennis">{KENNIS.map(([a, b]) => <div key={a}><dt>{a}</dt><dd>{b}</dd></div>)}</dl>
      </section>
    </>
  )
}
