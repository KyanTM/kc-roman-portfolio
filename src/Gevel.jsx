import { useNavigate, useRouter } from '@tanstack/react-router'
import { wandel } from './doorgang'
import { useTekst } from './taal'

const B = 4, H = 6 // meter, zie bron/poorten.py

// De knop naast een poort en de poort zelf openen dezelfde deur.
export function usePoort(p, poort) {
  const router = useRouter()
  const naar = useNavigate()
  const t = useTekst()
  const doel = { to: t.naar(`/projecten/${p.id}`) }
  const stap = async (e) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button) return
    e.preventDefault()
    if (document.querySelector('.doorgang')) return
    const link = poort?.current ?? e.currentTarget
    if (!link.animate || matchMedia('(prefers-reduced-motion: reduce)').matches) return naar(doel)
    router.preloadRoute(doel).catch(() => {})
    link.classList.add('open')
    try {
      await wandel(link, p, () => link.isConnected && naar(doel))
    } catch {
      if (link.isConnected) location.assign(link.href)
    } finally {
      link.classList.remove('open')
    }
  }
  const laad = () => router.preloadRoute(doel).catch(() => {})
  return { href: doel.to, onClick: stap, onPointerEnter: laad, onFocus: laad }
}

export default function Gevel({ project: p, kop: Kop = 'h3', ref }) {
  const t = useTekst()
  const link = usePoort(p)
  const [gb, gh, gz] = p.gat
  const pc = (v) => `${(v * 100).toFixed(3)}%`
  return (
    <a ref={ref} className="gevel" aria-label={ref ? t.gevel.open(p.naam) : undefined} {...link}>
      <span className="bouw">
        <span className="gat" data-vertrek={p.vertrek} style={{ left: pc((B / 2 - gb / 2) / B - 0.002), width: pc(gb / B + 0.004), top: pc(1 - (gz + gh) / H - 0.001), height: pc(gh / H + 0.002) }}>
          <img className="binnen" src={`/mozaiek/${p.mozaiek}-klein.webp`} alt="" width="440" height="440" fetchPriority="low" decoding="sync" />
          <span className="deur links"><img src={`/beeld/deur-${p.gevel}.webp`} alt="" fetchPriority="low" decoding="sync" /></span>
          <span className="deur rechts"><img src={`/beeld/deur-${p.gevel}.webp`} alt="" fetchPriority="low" decoding="sync" /></span>
        </span>
        <img className="steen" src={`/beeld/gevel-${p.gevel}.webp`} srcSet={`/beeld/gevel-${p.gevel}-560.webp 560w, /beeld/gevel-${p.gevel}.webp 1100w`} sizes="(max-width: 34rem) 100vw, (max-width: 68rem) 50vw, 25vw" width="1100" height="1650" alt="" fetchPriority="low" decoding="sync" />
      </span>
      <span className="bordje">
        <Kop>{p.naam}</Kop>
        <span>{p.zin}</span>
      </span>
    </a>
  )
}
