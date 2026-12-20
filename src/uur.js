// Het uur op het toestel van de bezoeker kiest het licht van de ingang. Er wordt niets verstuurd.
// Deze functie staat ook letterlijk in een klein script in de HTML, dus ze gebruikt niets van buitenaf.
export function moment() {
  const uur = new Date().getHours()
  return uur >= 6 && uur < 11 ? 'ochtend' : uur >= 11 && uur < 17 ? 'middag' : 'avond'
}

// Het vaste beeld voor dat moment. Het middagbeeld heeft geen achtervoegsel, het staat ook zonder JavaScript.
export const beeld = (naam, m) => `/beeld/${naam}${m === 'middag' ? '' : '-' + m}.webp`
