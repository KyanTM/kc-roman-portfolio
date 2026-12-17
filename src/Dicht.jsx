// Toont twee gesloten deuren als de muur van bezoekers niet bereikbaar is.
// Het verhaal over Janus komt uit de Res Gestae van Augustus, hoofdstuk 13.
export default function Dicht({ children }) {
  return (
    <div className="dicht">
      <div className="dichtedeur" aria-hidden="true">
        <img src="/beeld/deur-artrium.webp" alt="" />
        <img src="/beeld/deur-artrium.webp" alt="" />
      </div>
      <div>
        <p><strong>De poort naar de muur is even dicht.</strong></p>
        <p>{children}</p>
        <p>In Rome ging de poort van Janus alleen dicht als er overal vrede was. Keizer Augustus schreef trots dat dat in zijn tijd drie keer gebeurde. Hier is het gewoon een storing.</p>
      </div>
    </div>
  )
}
