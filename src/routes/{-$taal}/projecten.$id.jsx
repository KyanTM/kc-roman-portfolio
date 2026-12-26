import { createFileRoute, Link, notFound } from '@tanstack/react-router'
import { useRef } from 'react'
import Gevel, { usePoort } from '../../Gevel'
import Mozaiek from '../../Tableau'
import { Datamodel, Kijker, Prijs, Ticketpoort } from '../../Stukken'
import { buren, zoekProject } from '../../projecten'
import { Verdwaald } from '../__root'
import { hoofd } from '../../adres'
import { tekst, useTekst } from '../../taal'

export const Route = createFileRoute('/{-$taal}/projecten/$id')({
  loader: ({ params }) => { if (!zoekProject(params.id)) throw notFound() },
  head: ({ params }) => {
    const p = zoekProject(params.id, tekst(params.taal).projecten)
    return p ? hoofd(params.taal, `/projecten/${p.id}`, { titel: `${p.naam} | Kyan Collier`, uitleg: p.lead }) : {}
  },
  component: Project,
  notFoundComponent: Verdwaald,
})

// Een beeld voor de kijker: de naam en de beschrijving komen uit de taal, de rest is overal hetzelfde
const beelden = (teksten, ...maten) => maten.map(([src, b, h], i) => ({ naam: teksten[i][0], alt: teksten[i][1], src, b, h }))

const VERHAAL = {
  artrium: ({ t: { artrium: t } }) => (
    <>
      <section className="vertrek breed" data-vertrek="pleister"><Ticketpoort /></section>
      <section className="vertrek stappen" data-vertrek="pleister">
        <h2>{t.kop}</h2>
        <ol>
          <li>
            <img src="/beeld/artrium-tekenblad.webp" width="1200" height="848" alt={t.stappen[0][2]} loading="lazy" />
            <div><h3>{t.stappen[0][0]}</h3><p>{t.stappen[0][1]}</p></div>
          </li>
          <li>
            <img src="/beeld/artrium-ticket.webp" width="1400" height="661" alt={t.stappen[1][2]} loading="lazy" />
            <div><h3>{t.stappen[1][0]}</h3><p>{t.stappen[1][1]}</p></div>
          </li>
          <li>
            <img src="/beeld/artrium-zaal.webp" width="1100" height="700" alt={t.stappen[2][2]} loading="lazy" />
            <div><h3>{t.stappen[2][0]}</h3><p>{t.stappen[2][1]}</p></div>
          </li>
        </ol>
      </section>
      <section className="vertrek slot" data-vertrek="omber">
        <h2>{t.slot[0]}</h2>
        <p className="lead">{t.slot[1]}</p>
      </section>
    </>
  ),
  tismrover: ({ t: { rover: t } }) => (
    <>
      <section className="vertrek breed" data-vertrek="pleister">
        <img className="foto" src="/beeld/rover.webp" width="1200" height="676" alt={t.foto} loading="lazy" />
      </section>
      <section className="vertrek twee" data-vertrek="pleister">
        <div className="tekst">
          <h2>{t.kop}</h2>
          <p>{t.tekst[0]}</p>
          <p>{t.tekst[1]}</p>
        </div>
        <Kijker beelden={beelden(t.beelden, ['rover-blokschema', 1385, 779], ['rover-bekabeling', 1136, 606])} />
      </section>
      <section className="vertrek slot" data-vertrek="omber">
        <h2>{t.slot[0]}</h2>
        <div className="tekst">
          <p className="lead">{t.slot[1]}</p>
          <a className="knop" href="https://youtu.be/G7kWnK42k9c">{t.knop}</a>
        </div>
      </section>
    </>
  ),
  'feest-op-tafel': ({ t: { feest: t } }) => (
    <>
      <section className="vertrek breed" data-vertrek="pleister">
        <Kijker beelden={beelden(t.beelden, ['desserts', 1245, 712], ['feest-start', 1245, 712])} uitleg={t.uitleg} />
      </section>
      <section className="vertrek twee" data-vertrek="pleister">
        <div className="tekst">
          <h2>{t.kop}</h2>
          <p>{t.tekst[0]}</p>
          <p>{t.tekst[1]}</p>
        </div>
        <Prijs />
      </section>
    </>
  ),
  'kvv-rauw': ({ t: { kvv: t } }) => (
    <>
      <section className="vertrek breed" data-vertrek="pleister">
        <Kijker beelden={beelden(t.beelden, ['kvv-fiche', 905, 530], ['kvv-usecases', 1385, 1585])} />
      </section>
      <section className="vertrek twee" data-vertrek="pleister">
        <div className="tekst">
          <h2>{t.kop}</h2>
          <p>{t.tekst[0]}</p>
          <p>{t.tekst[1]}</p>
        </div>
        <Datamodel />
      </section>
    </>
  ),
}

function Richting({ project, terug = false }) {
  const t = useTekst()
  return (
    <Link className={terug ? 'terug' : 'verder'} to={t.naar(`/projecten/${project.id}`)} viewTransition
      aria-label={t.project[terug ? 'vorige' : 'volgende'](project.naam)}>
      <svg viewBox="0 0 32 20" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
        <path d="M1 10H30M21 1l9 9-9 9" />
      </svg>
      <span>{project.naam}</span>
    </Link>
  )
}

function Project() {
  const { id } = Route.useParams()
  const t = useTekst()
  const p = zoekProject(id, t.projecten)
  const { nummer, totaal, vorige, volgende: v } = buren(id, t.projecten)
  const poort = useRef(null)
  const open = usePoort(v, poort)
  const Verhaal = VERHAAL[id]
  return (
    <article>
      <nav className="wissel" aria-label={t.project.wissel} data-vertrek={p.vertrek}>
        <Richting project={vorige} terug />
        <Link className="overzicht" to={t.naar('/projecten')} aria-label={t.project.telling(nummer, totaal)}>
          <svg viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><path d="M0 0h7v7H0zM9 0h7v7H9zM0 9h7v7H0zM9 9h7v7H9z" /></svg>
          <span>{t.project.alle}</span> {nummer} / {totaal}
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
      <Verhaal t={t} />
      <section className="volgende" data-vertrek={v.vertrek} data-gevel={v.gevel}>
        <div>
          <p>{t.project.volgend}</p>
          <h2>{v.naam}</h2>
          <p className="lead">{v.zin}</p>
          <div className="knoppen">
            <a className="knop" {...open}>{t.project.open}</a>
            <Link className="knop stil" to={t.naar('/projecten')}>{t.project.alle}</Link>
          </div>
          <Richting project={vorige} terug />
        </div>
        <Gevel ref={poort} project={v} key={v.id} />
      </section>
    </article>
  )
}
