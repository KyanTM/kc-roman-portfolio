import { createFileRoute, Link, notFound } from '@tanstack/react-router'
import { useRef } from 'react'
import Gevel, { usePoort } from '../Gevel'
import Mozaiek from '../Tableau'
import { Datamodel, Kijker, Prijs, Ticketpoort } from '../Stukken'
import { buren, zoekProject } from '../projecten'
import { Verdwaald } from './__root'
import { kanoniek } from '../adres'

export const Route = createFileRoute('/projecten/$id')({
  loader: ({ params }) => { if (!zoekProject(params.id)) throw notFound() },
  head: ({ params }) => {
    const p = zoekProject(params.id)
    return p ? { meta: [{ title: `${p.naam} | Kyan Collier` }, { name: 'description', content: p.lead }], links: [kanoniek(`/projecten/${p.id}`)] } : {}
  },
  component: Project,
  notFoundComponent: Verdwaald,
})

const VERHAAL = {
  artrium: () => (
    <>
      <section className="vertrek breed" data-vertrek="pleister"><Ticketpoort /></section>
      <section className="vertrek stappen" data-vertrek="pleister">
        <h2>Van papier naar museum</h2>
        <ol>
          <li>
            <img src="/beeld/artrium-tekenblad.webp" width="1200" height="848" alt="Tekenblad met een Romeinse mozaïekrand en een leeg wit vlak" loading="lazy" />
            <div><h3>Teken</h3><p>Je tekent in het witte vlak. De app herkent het blad aan de rand en knipt je tekening recht uit, ook als je gsm scheef staat.</p></div>
          </li>
          <li>
            <img src="/beeld/artrium-ticket.webp" width="1400" height="661" alt="Museumticket van Artrium met een tekening van de tempel" loading="lazy" />
            <div><h3>Scan je ticket</h3><p>Ook het ticket is een herkenningspunt. Daarom staat het vol details. Hoe meer de camera kan terugvinden, hoe steviger de poort blijft staan.</p></div>
          </li>
          <li>
            <img src="/beeld/artrium-zaal.webp" width="1100" height="700" alt="Museumzaal met rode muren en zuilen, met testbeelden in de lijsten" loading="lazy" />
            <div><h3>Stap binnen</h3><p>Door de open deuren zie je de zaal met je werken. Op dit beeld hangen er nog testbeelden in de lijsten.</p></div>
          </li>
        </ol>
      </section>
      <section className="vertrek slot" data-vertrek="omber">
        <h2>Het project loopt nog</h2>
        <p className="lead">We werken er dit academiejaar nog aan. De volgende stap is testen op verschillende gsm’s.</p>
      </section>
    </>
  ),
  tismrover: () => (
    <>
      <section className="vertrek breed" data-vertrek="pleister">
        <img className="foto" src="/beeld/rover.webp" width="1200" height="676" alt="De rover met een breadboard vol gekleurde draadjes en een vlaggetje met het Tismrover-logo" loading="lazy" />
      </section>
      <section className="vertrek twee" data-vertrek="pleister">
        <div className="tekst">
          <h2>Ligt het aan de code of aan een los draadje?</h2>
          <p>Ik hielp de camera en de sensoren aan de praat te krijgen. Als er geen beeld of meting binnenkwam, zocht ik mee uit waar het misliep.</p>
          <p>Als je alles ineens aansluit en er verschijnt niets op je scherm, weet je dat nog altijd niet. Ik zou bij een volgend project de onderdelen dus opnieuw apart testen.</p>
        </div>
        <Kijker beelden={[
          { naam: 'Schema', src: 'rover-blokschema', b: 1385, h: 779, alt: 'Blokschema met de Orange Pi in het midden en daarrond de sensoren, webcam, ESP32 en stappenmotor' },
          { naam: 'Bekabeling', src: 'rover-bekabeling', b: 1136, h: 606, alt: 'Bekabelingsschema met de Orange Pi, het breadboard, de stappenmotor en een noodknop' },
        ]} />
      </section>
      <section className="vertrek slot" data-vertrek="omber">
        <h2>Tijdens de demo werkte alles samen</h2>
        <div className="tekst">
          <p className="lead">We lieten de rover rijden, toonden de metingen en bekeken tegelijk het beeld van de camera. Ook het vlaggetje draaide mee, dankzij een stappenmotor.</p>
          <a className="knop" href="https://youtu.be/G7kWnK42k9c">Bekijk de demo op YouTube</a>
        </div>
      </section>
    </>
  ),
  'feest-op-tafel': () => (
    <>
      <section className="vertrek breed" data-vertrek="pleister">
        <Kijker beelden={[
          { naam: 'Desserts', src: 'desserts', b: 1245, h: 712, alt: 'Dessertoverzicht met chocolademousse, tiramisu en citroentaart, telkens met de prijs' },
          { naam: 'Startpagina', src: 'feest-start', b: 1245, h: 712, alt: 'Startpagina van Feest op Tafel met een grote foto van een tiramisu' },
        ]} />
      </section>
      <section className="vertrek twee" data-vertrek="pleister">
        <div className="tekst">
          <h2>Hoeveel kost de tiramisu?</h2>
          <p>Pas je de prijs aan in het beheer, dan moet die bij het juiste dessert in de winkel verschijnen. Daarom werkte ik de databank, de formulieren en het overzicht samen uit.</p>
          <p>Door zelf de formulieren te maken, merkte ik sneller welke gegevens ik nodig had. Bij een volgende webapp zou ik het ontwerp van de schermen dus opnieuw naast het datamodel leggen.</p>
        </div>
        <Prijs />
      </section>
    </>
  ),
  'kvv-rauw': () => (
    <>
      <section className="vertrek breed" data-vertrek="pleister">
        <Kijker beelden={[
          { naam: 'Wedstrijdfiche', src: 'kvv-fiche', b: 905, h: 530, alt: 'Schermontwerp van een wedstrijdfiche met datum, uur, plaats en aanwezigheid' },
          { naam: 'Use cases', src: 'kvv-usecases', b: 1385, h: 1585, alt: 'Use-casediagram met wat spelers, ouders, trainers en beheerders kunnen doen' },
        ]} />
      </section>
      <section className="vertrek twee" data-vertrek="pleister">
        <div className="tekst">
          <h2>Wie komt er naar de wedstrijd?</h2>
          <p>Voor het datamodel is “afwezig” op zich onvoldoende. Je moet weten over welke speler het gaat én voor welke wedstrijd.</p>
          <p>Een concrete wedstrijd erbij nemen hielp mij om de relaties uit te leggen. De programmatie zelf viel buiten onze opdracht.</p>
        </div>
        <Datamodel />
      </section>
    </>
  ),
}

function Richting({ project, terug = false }) {
  const richting = terug ? 'Vorige' : 'Volgende'
  return (
    <Link className={terug ? 'terug' : 'verder'} to="/projecten/$id" params={{ id: project.id }} viewTransition
      aria-label={`${richting} project, ${project.naam}`}>
      <svg viewBox="0 0 32 20" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
        <path d="M1 10H30M21 1l9 9-9 9" />
      </svg>
      <span>{project.naam}</span>
    </Link>
  )
}

function Project() {
  const { id } = Route.useParams()
  const p = zoekProject(id)
  const { nummer, totaal, vorige, volgende: v } = buren(id)
  const poort = useRef(null)
  const open = usePoort(v, poort)
  const Verhaal = VERHAAL[id]
  return (
    <article>
      <nav className="wissel" aria-label="Wissel van project" data-vertrek={p.vertrek}>
        <Richting project={vorige} terug />
        <Link className="overzicht" to="/projecten" aria-label={`Alle projecten, project ${nummer} van ${totaal}`}>
          <svg viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><path d="M0 0h7v7H0zM9 0h7v7H9zM0 9h7v7H0zM9 9h7v7H9z" /></svg>
          <span>Alle projecten</span> {nummer} / {totaal}
        </Link>
        <Richting project={v} />
      </nav>
      <section className="vertrek projectkop" data-vertrek={p.vertrek}>
        <div className="tekst">
          <h1>{p.naam}</h1>
          <p className="lead">{p.lead}</p>
          <dl className="feiten">{p.feiten.map(([a, b]) => <div key={a}><dt>{a}</dt><dd>{b}</dd></div>)}</dl>
        </div>
        <Mozaiek naam={p.mozaiek} alt={p.mozaiekAlt} eerst />
      </section>
      <Verhaal />
      <section className="volgende" data-vertrek={v.vertrek} data-gevel={v.gevel}>
        <div>
          <p>Volgend project</p>
          <h2>{v.naam}</h2>
          <p className="lead">{v.zin}</p>
          <div className="knoppen">
            <a className="knop" {...open}>Open de poort</a>
            <Link className="knop stil" to="/projecten">Alle projecten</Link>
          </div>
          <Richting project={vorige} terug />
        </div>
        <Gevel ref={poort} project={v} key={v.id} />
      </section>
    </article>
  )
}
