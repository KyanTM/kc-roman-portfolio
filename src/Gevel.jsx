import { useRef, useState } from 'react'
import { useNavigate, useRouter } from '@tanstack/react-router'
import { milliseconden } from './tijd'

const B = 4, H = 6 // meter, zie bron/poorten.py

// Een gevel met een echte dubbele deur. Aanwijzen zet ze op een kier, klikken opent ze en je stapt naar binnen.
export default function Gevel({ project: p, kop: Kop = 'h3' }) {
  const [open, zetOpen] = useState(false)
  const bezig = useRef(false)
  const router = useRouter()
  const naar = useNavigate()
  const doel = { to: '/projecten/$id', params: { id: p.id } }
  const [gb, gh, gz] = p.gat
  const stap = (e) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button) return
    e.preventDefault()
    if (bezig.current) return
    bezig.current = true
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return naar(doel)
    router.preloadRoute(doel).catch(() => {})
    zetOpen(true)
    const duur = milliseconden(e.currentTarget, '--time-door')
    setTimeout(() => naar(doel), duur)
  }
  const pc = (v) => `${(v * 100).toFixed(3)}%`
  return (
    <a
      className={`gevel ${open ? 'open' : ''}`}
      href={`/projecten/${p.id}`}
      onClick={stap}
      onPointerEnter={() => router.preloadRoute(doel).catch(() => {})}
      style={{ '--ox': '50%', '--oy': pc(1 - (gz + gh * 0.55) / H) }}
    >
      <span className="bouw">
        <span className="gat" style={{ left: pc((B / 2 - gb / 2) / B - 0.002), width: pc(gb / B + 0.004), top: pc(1 - (gz + gh) / H - 0.001), height: pc(gh / H + 0.002) }}>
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
