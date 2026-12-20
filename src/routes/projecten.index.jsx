import { createFileRoute } from '@tanstack/react-router'
import Gevel from '../Gevel'
import { PROJECTEN } from '../projecten'
import { kanoniek } from '../adres'

export const Route = createFileRoute('/projecten/')({
  head: () => ({ meta: [{ title: 'Projecten | Kyan Collier' }, { name: 'description', content: 'Vier projecten van Kyan Collier: Artrium, Tismrover, Feest op Tafel en KVV Rauw.' }], links: [kanoniek('/projecten')] }),
  component: () => (
    <section className="straat pagina">
      <div className="straatkop" data-vertrek="omber">
        <h1>Vier projecten, vier poorten</h1>
        <p>Ik werkte er telkens samen met medestudenten aan. Achter elke poort lees je wat ik zelf deed.</p>
      </div>
      <div className="gevels">{PROJECTEN.map((p) => <Gevel key={p.id} project={p} kop="h2" />)}</div>
    </section>
  ),
})
