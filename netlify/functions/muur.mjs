// Toont de muur en haalt een mozaïek weg
export { default } from '../muur.mjs'
export const config = { path: ['/api/muur', '/api/muur/:id'], method: ['GET', 'DELETE'] }
