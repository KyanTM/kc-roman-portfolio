// Hangt een mozaïek op. Netlify telt zelf hoe vaak één bezoeker dat doet, zodat ik geen IP-adres moet bewaren.
export { default } from '../muur.mjs'
export const config = { path: '/api/muur', method: 'POST', rateLimit: { windowLimit: 5, windowSize: 180, aggregateBy: ['ip', 'domain'] } }
