import { createFileRoute } from '@tanstack/react-router'
import { hoofd } from '../../adres'
import { tekst, useTekst } from '../../taal'

export const Route = createFileRoute('/{-$taal}/cv')({
  head: ({ params }) => hoofd(params.taal, '/cv', tekst(params.taal).cv),
  component: Cv,
})

function Cv() {
  const t = useTekst().cv
  return (
    <>
      <section className="vertrek weg" data-vertrek="oker">
        <div className="tekst">
          <h1>{t.kop}</h1>
          <p className="lead">{t.lead}</p>
          <a className="knop" href={t.pdf} download>{t.knop}</a>
        </div>
        <ol className="palen">
          {t.palen.map(([romeins, jaar, wat, waar]) => (
            <li key={jaar}>
              <div className="paal"><img src="/beeld/mijlpaal.webp" width="500" height="1050" alt="" /><span aria-hidden="true">{romeins}</span></div>
              <div><strong>{jaar}</strong><h2>{wat}</h2><p>{waar}</p></div>
            </li>
          ))}
        </ol>
      </section>
      <section className="vertrek" data-vertrek="pleister">
        <h2>{t.werk}</h2>
        <dl className="kennis">{t.kennis.map(([a, b]) => <div key={a}><dt>{a}</dt><dd>{b}</dd></div>)}</dl>
      </section>
    </>
  )
}
