import { createFileRoute } from '@tanstack/react-router'
import Gevel from '../../Gevel'
import { hoofd } from '../../adres'
import { tekst, useTekst } from '../../taal'

export const Route = createFileRoute('/{-$taal}/projecten/')({
  head: ({ params }) => hoofd(params.taal, '/projecten', tekst(params.taal).overzicht),
  component: Overzicht,
})

function Overzicht() {
  const t = useTekst()
  return (
    <section className="straat pagina">
      <div className="straatkop" data-vertrek="omber">
        <h1>{t.overzicht.kop}</h1>
        <p>{t.overzicht.tekst}</p>
      </div>
      <div className="gevels">{t.projecten.map((p) => <Gevel key={p.id} project={p} kop="h2" />)}</div>
    </section>
  )
}
