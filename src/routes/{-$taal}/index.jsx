import { createFileRoute, Link } from '@tanstack/react-router'
import { useState } from 'react'
import Ingang from '../../Ingang'
import Mozaiek from '../../Tableau'
import Gevel from '../../Gevel'
import Opgraving from '../../Opgraving'
import { hoofd } from '../../adres'
import { zoekProject } from '../../projecten'
import { tekst, useTekst } from '../../taal'

export const Route = createFileRoute('/{-$taal}/')({
  head: ({ params }) => hoofd(params.taal, '/', tekst(params.taal).start),
  component: Start,
})

function Schuif({ t }) {
  const [x, zetX] = useState(52)
  return (
    <div className="schuif" style={{ '--x': `${x}%` }}>
      <img src="/beeld/kyan.webp" width="1100" height="1466" alt={t.foto} loading="lazy" />
      <img className="boven" src="/mozaiek/kyan.webp" width="1200" height="1599" alt={t.fotoMozaiek} loading="lazy" />
      <span className="greep" aria-hidden="true" />
      <input type="range" min="0" max="100" value={x} onChange={(e) => zetX(+e.target.value)} aria-label={t.schuif} />
    </div>
  )
}

function Start() {
  const t = useTekst()
  const s = t.start
  return (
    <>
      <Ingang />

      <section className="vertrek atrium" id="atrium" tabIndex={-1} data-vertrek="omber">
        <Schuif t={s} />
        <div className="tekst">
          <h1>{s.kop}</h1>
          <p className="lead">{s.lead}</p>
          <p>{s.tekst}</p>
          <dl className="getallen">
            <div><dt><span className="streep">X</span></dt><dd>{s.caches}</dd></div>
            <div><dt>III</dt><dd>{s.honden}</dd></div>
          </dl>
        </div>
      </section>

      <section className="straat" aria-labelledby="straatkop">
        <div className="straatkop" data-vertrek="omber">
          <h2 id="straatkop">{s.straat[0]}</h2>
          <p>{s.straat[1]}</p>
        </div>
        <div className="gevels">{t.projecten.map((p) => <Gevel key={p.id} project={p} />)}</div>
      </section>

      <section className="vertrek gebruikt" data-vertrek="pleister">
        <h2>{s.gebruikt}</h2>
        <ul>
          {s.middelen.map(([naam, uitleg, id]) => {
            const p = zoekProject(id)
            return (
              <li key={naam}>
                <Link to={t.naar(`/projecten/${id}`)}>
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
          <h2>{s.waakhonden.kop}</h2>
          <p className="lead">{s.waakhonden.lead}</p>
          <p>{s.waakhonden.vesuvius}</p>
          <p>{s.waakhonden.thuis}</p>
          <div className="kleintjes">
            <img src="/beeld/hond-grijs.webp" width="900" height="991" alt={s.waakhonden.grijs} loading="lazy" />
            <img src="/beeld/hond-licht.webp" width="900" height="1279" alt={s.waakhonden.licht} loading="lazy" />
          </div>
        </div>
        <Opgraving />
      </section>

      <section className="vertrek proef" data-vertrek="rood">
        <Mozaiek naam="logo" alt={s.proef.logo} />
        <div className="tekst">
          <h2>{s.proef.kop}</h2>
          <p className="lead">{s.proef.lead}</p>
          <p>{s.proef.tekst}</p>
          <Link className="knop" to={t.naar('/atelier')}>{s.proef.knop}</Link>
        </div>
      </section>
    </>
  )
}
