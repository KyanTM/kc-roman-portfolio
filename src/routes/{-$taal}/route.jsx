import { createFileRoute, notFound, Outlet } from '@tanstack/react-router'
import { TALEN } from '../../adres'
import { Verdwaald } from '../__root'

// Het eerste deel van het adres is een taal of ontbreekt. Al de rest bestaat niet.
export const Route = createFileRoute('/{-$taal}')({
  beforeLoad: ({ params: { taal } }) => { if (taal !== undefined && (taal === 'nl' || !TALEN.includes(taal))) throw notFound() },
  component: Outlet,
  notFoundComponent: Verdwaald,
})
