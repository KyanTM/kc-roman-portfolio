// Kijkt voor elke build na of de drie talen dezelfde teksten hebben. Ontbreekt er een vertaling, dan stopt de build.
import { existsSync } from 'node:fs'
import nl from '../src/taal/nl.js'
import en from '../src/taal/en.js'
import fr from '../src/taal/fr.js'

const fout = []
const soort = (x) => (Array.isArray(x) ? 'lijst' : typeof x)

function vergelijk(a, b, waar) {
  if (soort(a) !== soort(b)) return fout.push(`${waar}: verwacht ${soort(a)}, kreeg ${soort(b)}`)
  if (typeof a === 'function' && a.length !== b.length) fout.push(`${waar}: ander aantal gegevens`)
  if (typeof b === 'string') {
    if (!b.trim()) fout.push(`${waar}: leeg`)
    if (b.includes('—')) fout.push(`${waar}: em-dash`)
    if (waar.startsWith('fr') && / [:;?!»%]|« /.test(b)) fout.push(`${waar}: gewone spatie bij een leesteken`)
  }
  if (a && typeof a === 'object') for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) vergelijk(a[k], b[k], `${waar}.${k}`)
}
for (const t of [nl, en, fr]) {
  vergelijk(nl, t, t.code)
  if (!existsSync(`public${t.cv.pdf}`)) fout.push(`${t.code}.cv.pdf: public${t.cv.pdf} bestaat niet`)
}
if (fout.length) {
  console.error(`De talen kloppen niet:\n${fout.join('\n')}`)
  process.exit(1)
}
console.log('Nederlands, Engels en Frans hebben dezelfde teksten')
