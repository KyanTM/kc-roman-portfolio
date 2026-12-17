import { createFileRoute } from '@tanstack/react-router'
import { Verdwaald } from './__root'

export const Route = createFileRoute('/404')({
  head: () => ({ meta: [{ title: 'Pagina niet gevonden | Kyan Collier' }, { name: 'robots', content: 'noindex' }] }),
  component: Verdwaald,
})
