import { createFileRoute } from '@tanstack/react-router'
import { tekst } from '../../taal'
import { Verdwaald } from '../__root'

export const Route = createFileRoute('/{-$taal}/404')({
  head: ({ params }) => ({ meta: [{ title: tekst(params.taal).verdwaald.titel }, { name: 'robots', content: 'noindex' }] }),
  component: Verdwaald,
})
