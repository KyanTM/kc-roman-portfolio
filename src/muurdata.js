// Wat een bezoeker zelf ophing, onthoudt alleen zijn eigen browser. De sleutel dient om het weer weg te halen.
const PLEK = 'mijn-mozaieken'
export const mijne = () => { try { return JSON.parse(localStorage.getItem(PLEK)) ?? [] } catch { return [] } }
export const zetMijne = (l) => { try { localStorage.setItem(PLEK, JSON.stringify(l)) } catch { /* vol of geblokkeerd: de muur werkt ook zonder */ } }

// Mijn beheerlink eindigt op #beheer=... Dat deel gaat nooit mee naar de server en verdwijnt meteen uit de adresbalk.
const BEHEER = 'muur-beheer'
export function beheer() {
  const s = location.hash.match(/^#beheer=(\w+)$/)?.[1]
  try {
    if (s) { localStorage.setItem(BEHEER, s); history.replaceState(history.state, '', `${location.pathname}#muur`) }
    return localStorage.getItem(BEHEER) ?? s ?? ''
  } catch { return s ?? '' }
}
export const stopBeheer = () => { try { localStorage.removeItem(BEHEER) } catch { /* er was niets bewaard */ } }

export const naarTekst = (buffer) => {
  let s = ''
  for (const b of new Uint8Array(buffer)) s += String.fromCharCode(b)
  return btoa(s)
}
export const vanTekst = (t) => Uint8Array.from(atob(t), (c) => c.charCodeAt(0)).buffer

const dicht = () => Object.assign(new Error('De muur is niet bereikbaar.'), { dicht: true, code: 'dicht' })
// De pagina zoekt bij de code de melding in de juiste taal. De Nederlandse tekst is alleen een vangnet.
const fout = (tekst, code) => Object.assign(new Error(tekst), { code })

// Een gewone webhost zonder deze dienst antwoordt met een pagina. Dat telt ook als niet bereikbaar.
export async function vraagMuur(pad = '', opties) {
  let r
  try { r = await fetch(`/api/muur${pad}`, opties) } catch { throw dicht() }
  if (r.status === 429) throw fout('Je hing net al enkele mozaïeken op. Wacht enkele minuten en probeer het opnieuw.', 'snel')
  if (!r.headers.get('content-type')?.includes('json')) throw dicht()
  const d = await r.json()
  if (r.status === 500) throw dicht()
  if (!r.ok) throw fout(d.fout, d.code)
  return d
}
