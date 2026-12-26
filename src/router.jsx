import { createRouter } from '@tanstack/react-router'
import { routeTree } from './routeTree.gen'

export function getRouter() {
  // Bij het laden zet een script in de HTML de pagina al op haar plaats. De router doet dat nog eens zodra de JavaScript er is.
  // Wie dan al scrolt, sprong zo terug naar boven. Die ene keer blijft de pagina dus staan.
  let geladen = typeof window === 'undefined'
  const scrollRestoration = () => {
    if (geladen) return true
    geladen = true
    // Laat de router die plaats wel onthouden, voor als je later teruggaat
    document.dispatchEvent(new Event('scroll'))
    return false
  }
  return createRouter({ routeTree, scrollRestoration, defaultPreload: 'intent', trailingSlash: 'always' })
}
