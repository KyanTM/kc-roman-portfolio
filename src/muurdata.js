// Wat een bezoeker zelf ophing, onthoudt alleen zijn eigen browser. De sleutel dient om het weer weg te halen.
const PLEK = 'mijn-mozaieken'
export const mijne = () => { try { return JSON.parse(localStorage.getItem(PLEK)) ?? [] } catch { return [] } }
export const zetMijne = (l) => { try { localStorage.setItem(PLEK, JSON.stringify(l)) } catch { /* vol of geblokkeerd: de muur werkt ook zonder */ } }

export const naarTekst = (buffer) => {
  let s = ''
  for (const b of new Uint8Array(buffer)) s += String.fromCharCode(b)
  return btoa(s)
}
export const vanTekst = (t) => Uint8Array.from(atob(t), (c) => c.charCodeAt(0)).buffer

// Een gewone webhost zonder deze dienst antwoordt met een pagina. Dat telt ook als niet bereikbaar.
export async function vraagMuur(pad = '', opties) {
  let r
  try { r = await fetch(`/api/muur${pad}`, opties) } catch { throw new Error('De muur is niet bereikbaar. Kijk je verbinding na en probeer opnieuw.') }
  if (!r.headers.get('content-type')?.includes('json')) throw new Error('De muur is nu niet bereikbaar. Probeer het later opnieuw.')
  const d = await r.json()
  if (!r.ok) throw new Error(d.fout)
  return d
}
