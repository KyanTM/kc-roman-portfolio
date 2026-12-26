// Het laatste beeld van de vlucht wordt een mozaïek. Daarna vallen de steentjes vanuit het midden weg
// en verschijnt de startpagina door de gaten. Een steentje is een pixel, ook hier.
import { milliseconden } from './tijd'

const toeval = (n) => { const s = Math.sin(n * 127.1) * 43758.5453; return s - Math.floor(s) }

export function breek(doek, beeld) {
  const W = doek.clientWidth, H = doek.clientHeight, dpr = Math.min(devicePixelRatio, 2)
  doek.width = W * dpr
  doek.height = H * dpr
  const ctx = doek.getContext('2d')
  ctx.scale(dpr, dpr)
  const stijl = getComputedStyle(doek)
  const voeg = stijl.getPropertyValue('--color-grout').trim()
  const leggen = milliseconden(doek, '--time-mosaic-set'), vallen = milliseconden(doek, '--time-mosaic-break')

  // Eén kleur per steentje: het beeld verkleind tot één pixel per steentje
  const t = Math.max(14, Math.min(W, H) / 40)
  const kol = Math.ceil(W / t), rij = Math.ceil(H / t)
  const klein = document.createElement('canvas')
  klein.width = kol
  klein.height = rij
  const kctx = klein.getContext('2d', { willReadFrequently: true })
  kctx.drawImage(beeld, 0, 0, kol, rij)
  const px = kctx.getImageData(0, 0, kol, rij).data
  const mx = W / 2, my = H * 0.45, ver = Math.hypot(Math.max(mx, W - mx), Math.max(my, H - my))
  const stenen = []
  for (let j = 0; j < rij; j++) {
    for (let i = 0; i < kol; i++) {
      const n = j * kol + i, k = 0.88 + toeval(n * 3) * 0.24
      const x = (i + 0.5) * t + (toeval(n) - 0.5) * t * 0.12, y = (j + 0.5) * t + (toeval(n * 5) - 0.5) * t * 0.12
      stenen.push({
        x, y,
        kleur: `rgb(${px[n * 4] * k | 0} ${px[n * 4 + 1] * k | 0} ${px[n * 4 + 2] * k | 0})`,
        hoek: (toeval(n * 7) - 0.5) * 0.14,
        // Vanuit het midden van de boog naar buiten, met wat toeval
        start: Math.min(0.62, (Math.hypot(x - mx, y - my) / ver) * 0.55 + toeval(n * 11) * 0.12),
        draai: (toeval(n * 13) - 0.5) * 7,
        zij: (x - mx) / ver * t * 5 + (toeval(n * 17) - 0.5) * t * 2,
      })
    }
  }

  const maat = t * 0.86
  const steen = (s, dx = 0, dy = 0, hoek = 0, sx = 1, alfa = 1) => {
    ctx.save()
    ctx.globalAlpha = alfa
    ctx.translate(s.x + dx, s.y + dy)
    ctx.rotate(s.hoek + hoek)
    ctx.scale(sx, 1)
    ctx.fillStyle = s.kleur
    ctx.fillRect(-maat / 2, -maat / 2, maat, maat)
    ctx.restore()
  }

  return new Promise((klaar) => {
    const begin = performance.now()
    const teken = (nu) => {
      // De tijd van een beeldje kan net voor het begin liggen. Zonder ondergrens flitst het hele mozaïek even op.
      const tijd = Math.max(0, nu - begin)
      ctx.clearRect(0, 0, W, H)
      if (tijd < leggen) {
        // Het beeld wordt mozaïek: de voegen en de steentjes komen op
        const a = tijd / leggen
        ctx.globalAlpha = 1
        ctx.drawImage(beeld, 0, 0, W, H)
        ctx.globalAlpha = a
        ctx.fillStyle = voeg
        ctx.fillRect(0, 0, W, H)
        for (const s of stenen) steen(s, 0, 0, 0, 1, a)
      } else {
        // De steentjes vallen weg en nemen hun voeg mee
        const u0 = (tijd - leggen) / vallen
        let bezig = false
        ctx.fillStyle = voeg
        for (const s of stenen) if (u0 < s.start) ctx.fillRect(s.x - t / 2, s.y - t / 2, t, t)
        for (const s of stenen) {
          const u = (u0 - s.start) / 0.38
          if (u <= 0) { steen(s); bezig = true; continue }
          if (u >= 1) continue
          bezig = true
          steen(s, s.zij * u, u * u * H * 0.9, s.draai * u, Math.cos(u * Math.PI * 1.5), 1 - u * u)
        }
        if (!bezig) return klaar()
      }
      requestAnimationFrame(teken)
    }
    // Het eerste beeld meteen, zodat er geen leeg moment is tussen de 3D-scène en het mozaïek
    teken(begin)
  })
}
