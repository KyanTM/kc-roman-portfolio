// Toont twee gesloten deuren als de muur van bezoekers niet bereikbaar is.
// Het verhaal over Janus komt uit de Res Gestae van Augustus, hoofdstuk 13.
import { useTekst } from './taal'

export default function Dicht({ children }) {
  const t = useTekst().dicht
  return (
    <div className="dicht">
      <div className="dichtedeur" aria-hidden="true">
        <img src="/beeld/deur-artrium.webp" alt="" />
        <img src="/beeld/deur-artrium.webp" alt="" />
      </div>
      <div>
        <p><strong>{t.kop}</strong></p>
        <p>{children}</p>
        <p>{t.janus}</p>
      </div>
    </div>
  )
}
