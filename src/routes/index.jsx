import { createFileRoute, Link } from '@tanstack/react-router'
import { useState } from 'react'
import Ingang from '../Ingang'
import Mozaiek from '../Tableau'
import Gevel from '../Gevel'
import Opgraving from '../Opgraving'
import { PROJECTEN } from '../projecten'
import { kanoniek } from '../adres'

export const Route = createFileRoute('/')({ head: () => ({ links: [kanoniek('/')] }), component: Start })

const GEBRUIKT = [
  ['Flutter', 'De app waarmee je een tekening scant', 'artrium'],
  ['Unity en Blender', 'De poort die uit een ticket oprijst', 'artrium'],
  ['Databanken', 'Desserts, prijzen en bestellingen', 'feest-op-tafel'],
  ['Figma', 'De schermen voor een voetbalclub', 'kvv-rauw'],
  ['Sensoren', 'Temperatuur, luchtdruk en licht meten', 'tismrover'],
]

function Schuif() {
  const [x, zetX] = useState(52)
  return (
    <div className="schuif" style={{ '--x': `${x}%` }}>
      <img src="/beeld/kyan.webp" width="1100" height="1466" alt="Foto van Kyan met een grijs-witte chihuahua op de arm" loading="lazy" />
      <img className="boven" src="/mozaiek/kyan.webp" width="1200" height="1599" alt="Dezelfde foto als mozaïek" loading="lazy" />
      <span className="greep" aria-hidden="true" />
      <input type="range" min="0" max="100" value={x} onChange={(e) => zetX(+e.target.value)} aria-label="Schuif tussen de foto en het mozaïek" />
    </div>
  )
}

function Start() {
  return (
    <>
      <Ingang />

      <section className="vertrek atrium" id="atrium" tabIndex={-1} data-vertrek="omber">
        <Schuif />
        <div className="tekst">
          <h1>Portfolio Kyan Collier</h1>
          <p className="lead">Ik ben Kyan en studeer Application Development &amp; AI aan Thomas More in Geel. In het middelbaar volgde ik Latijn-Wiskunde. Nu bouw ik het liefst webapps en test ik elk nieuw AI-model uit.</p>
          <p>Als ik niet achter mijn computer zit, ben ik geocaches aan het zoeken. Zo’n cache zoek je zoals een fout in je code. Ik kijk eerst waar het nog wél klopt en zoek vanaf daar verder, stap voor stap.</p>
          <dl className="getallen">
            <div><dt><span className="streep">X</span></dt><dd>Een X met een streep is 10 000. Zoveel geocaches vond ik al, en nog wat meer.</dd></div>
            <div><dt>III</dt><dd>Drie honden die me van mijn stoel krijgen.</dd></div>
          </dl>
        </div>
      </section>

      <section className="straat" aria-labelledby="straatkop">
        <div className="straatkop" data-vertrek="omber">
          <h2 id="straatkop">Klop aan bij een project</h2>
          <p>Elk project heeft zijn eigen voordeur.</p>
        </div>
        <div className="gevels">{PROJECTEN.map((p) => <Gevel key={p.id} project={p} />)}</div>
      </section>

      <section className="vertrek gebruikt" data-vertrek="pleister">
        <h2>Wat ik al gebruikte, en waarvoor</h2>
        <ul>
          {GEBRUIKT.map(([naam, uitleg, id]) => {
            const p = PROJECTEN.find((q) => q.id === id)
            return (
              <li key={naam}>
                <Link to="/projecten/$id" params={{ id }}>
                  <strong>{naam}</strong>
                  <span>{uitleg}</span>
                  <small>{p.naam}</small>
                  <img src={`/mozaiek/${p.mozaiek}-klein.webp`} alt="" width="440" height="440" loading="lazy" />
                </Link>
              </li>
            )
          })}
        </ul>
      </section>

      <div className="strook rood" />
      <section className="vertrek honden" data-vertrek="oker">
        <div className="tekst">
          <h2>Pas op voor de honden</h2>
          <p className="lead">De Romeinen hielden honden als gezelschap en om het huis te bewaken. In Pompeii lag er zelfs een mozaïek achter een voordeur om bezoekers te waarschuwen.</p>
          <p>In het jaar 79 verdween dat mozaïek onder de as van de Vesuvius. Pas in 1824 werd het huis weer opgegraven.</p>
          <p>Bij ons thuis is er weinig veranderd. Onze drie honden houden ons gezelschap en bewaken het huis. Ik ga graag met hen wandelen. Zo zit ik niet de hele dag achter de computer en kom ik ook eens buiten.</p>
          <div className="kleintjes">
            <img src="/beeld/hond-grijs.webp" width="900" height="991" alt="Een grijs-witte chihuahua ligt in het gras" loading="lazy" />
            <img src="/beeld/hond-licht.webp" width="900" height="1279" alt="Een kleine, lichte hond ligt met de ogen dicht op een terras" loading="lazy" />
          </div>
        </div>
        <Opgraving />
      </section>

      <section className="vertrek proef" data-vertrek="rood">
        <Mozaiek naam="logo" alt="Mozaïek van mijn logo, een laptop met de letters KC op het scherm" />
        <div className="tekst">
          <h2>Een steentje is eigenlijk een pixel</h2>
          <p className="lead">De Romeinen maakten beelden uit kleine blokjes kleur. Een scherm doet precies hetzelfde.</p>
          <p>In mijn atelier maak je van je eigen foto een mozaïek. De steentjes volgen de lijnen in je beeld, zoals een Romeinse ambachtsman ze legde.</p>
          <Link className="knop" to="/atelier">Leg je eigen mozaïek</Link>
        </div>
      </section>
    </>
  )
}
