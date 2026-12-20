import { milliseconden } from './tijd'

// De gevel en de achterwand bewegen met een verschillende snelheid.
// De opening zelf bepaalt hoe ver de camera moet gaan, ook bij een smalle poort.
export async function wandel(link, project, ga) {
  const bouw = link.querySelector('.bouw')
  const deur = bouw.querySelector('.gat')
  const positie = deur.getBoundingClientRect()
  if (positie.top >= innerHeight || positie.bottom <= 0) {
    deur.scrollIntoView({ block: 'center', behavior: 'instant' })
  }
  const gevel = bouw.getBoundingClientRect()
  const gat = deur.getBoundingClientRect()
  const breed = window.innerWidth, hoog = window.innerHeight
  const x = gat.left + gat.width / 2, y = gat.top + gat.height / 2
  const schaal = Math.max(breed / gat.width, hoog / gat.height) * 1.14
  const laag = document.createElement('div')
  laag.className = 'doorgang'
  laag.setAttribute('aria-hidden', 'true')
  laag.dataset.vertrek = project.vertrek
  laag.innerHTML = `
    <div class="schaduw"></div>
    <div class="opening">
      <div class="kamer">
        <div class="achterwand">
          <div class="vloer"></div>
          <div class="zuilen"></div>
          <div class="zuilen dichtbij"></div>
        </div>
      </div>
    </div>`
  const opening = laag.querySelector('.opening')
  const kamer = laag.querySelector('.kamer')
  const kunst = bouw.querySelector('.binnen').cloneNode()
  kunst.className = 'tableau'
  kamer.append(kunst)
  const kopie = bouw.cloneNode(true)
  kopie.querySelector('.binnen').remove()
  kopie.style.width = gevel.width + 'px'
  kopie.style.height = gevel.height + 'px'
  const straat = document.createElement('div')
  straat.className = 'straatbeeld'
  straat.append(kopie)
  // De gevels delen een muur. Schuif de buren mee tot ze buiten beeld vallen.
  for (const buur of link.closest('.gevels')?.querySelectorAll('.bouw') ?? []) {
    if (buur === bouw) continue
    const r = buur.getBoundingClientRect()
    const huis = buur.cloneNode(true)
    huis.classList.add('buur')
    Object.assign(huis.style, {
      left: (r.left - gevel.left) + 'px', top: (r.top - gevel.top) + 'px',
      width: r.width + 'px', height: r.height + 'px',
    })
    straat.append(huis)
  }
  laag.append(straat)
  document.body.append(laag)
  const duur = milliseconden(link, '--time-door')
  const aankomst = milliseconden(link, '--time-arrive')
  const beeldmaat = kunst.getBoundingClientRect().width
  const begin = Math.min(1, gat.width * 0.82 / beeldmaat)
  const animaties = []
  const animeer = (el, reeks, tijd = duur) => {
    const a = el.animate(reeks, { duration: tijd, fill: 'both' })
    animaties.push(a)
    return a.finished
  }
  const stop = () => {
    laag.remove()
    for (const a of animaties) a.cancel()
  }
  const ontsnap = e => { if (e.key === 'Escape') stop() }
  window.addEventListener('keydown', ontsnap)
  window.addEventListener('popstate', stop)
  try {
    const stappen = [], uitsneden = [], muren = [], tegels = []
    // Projectie van de deuropening en de kamer op dezelfde zichtlijn.
    for (let i = 0; i <= 48; i++) {
      const t = i / 48
      const stap = t * t * (3 - 2 * t)
      const midden = 1 - (1 - t * t) ** 5
      const cx = x + (breed / 2 - x) * midden
      const cy = y + (hoog / 2 - y) * midden
      const zoom = schaal ** (stap * (0.32 + t * 0.68))
      const w = gat.width * zoom / 2, h = gat.height * zoom / 2
      stappen.push({ transform: `translate(${cx - (x - gevel.left) * zoom}px, ${cy - (y - gevel.top) * zoom}px) scale(${zoom})` })
      uitsneden.push({ clipPath: `inset(${cy - h}px ${breed - cx - w}px ${hoog - cy - h}px ${cx - w}px)` })
      // De wand vult het gat. Het kunstwerk ligt verder weg en groeit dus trager.
      const diepte = Math.min(1, Math.max(2 * w / breed, 2 * h / hoog, stap))
      const maat = Math.min(1, 1.64 * w / beeldmaat, begin + (1 - begin) * stap * t)
      tegels.push({ transform: `scale(${maat / diepte})` })
      muren.push({ transform: `translate(${cx - breed / 2}px, ${cy - hoog / 2}px) scale(${diepte})` })
    }
    const taken = [
      animeer(straat, stappen), animeer(opening, uitsneden), animeer(kamer, muren), animeer(kunst, tegels),
      animeer(laag.querySelector('.schaduw'), [{ opacity: 0 }, { opacity: 1, offset: 0.55 }, { opacity: 1 }]),
      animeer(kamer.querySelector('.dichtbij'), [{ scale: 0.88, easing: 'ease-in' }, { scale: 1.8 }]),
      animeer(kamer.querySelector('.vloer'), [{ backgroundPositionY: '0%' }, { backgroundPositionY: '25%' }]),
    ]
    for (const kant of ['links', 'rechts']) {
      const stand = getComputedStyle(bouw.querySelector('.' + kant)).transform
      const hoek = getComputedStyle(link).getPropertyValue('--door-open').trim()
      taken.push(animeer(kopie.querySelector('.' + kant), [
        { transform: stand, easing: 'ease-in-out' },
        { transform: `rotateY(${kant === 'links' ? '-' : ''}${hoek})`, offset: 0.6 },
        { transform: `rotateY(${kant === 'links' ? '-' : ''}${hoek})` },
      ]))
    }
    await Promise.all(taken)
    straat.remove()
    await ga()
    await new Promise(requestAnimationFrame)
    if (!laag.isConnected) return
    const doel = document.querySelector('.projectkop .mozaiek')
    const van = kunst.getBoundingClientRect()
    const naar = doel?.getBoundingClientRect()
    // Op gsm staat het mozaïek vaak onder de vouw. Laat dan de tekst meteen vrij.
    const land = naar && naar.top >= 0 && naar.bottom <= hoog && naar.width
    laag.querySelector('.schaduw').remove()
    opening.classList.add('aankomst')
    const einde = land ? `translate(${naar.left + naar.width / 2 - breed / 2}px, ${naar.top + naar.height / 2 - hoog / 2}px) scale(${naar.width / van.width})` : 'scale(1.08)'
    await Promise.all([
      animeer(laag, [{ opacity: 1, offset: land ? 0.75 : 0.25 }, { opacity: 0 }], aankomst),
      animeer(kunst, [{ transform: 'none', easing: 'ease-out' }, { transform: einde }], aankomst),
      animeer(kamer.querySelector('.achterwand'), [{ opacity: 1 }, { opacity: 0 }], aankomst),
    ])
  } catch (e) {
    if (e.name !== 'AbortError') throw e
  } finally {
    window.removeEventListener('keydown', ontsnap)
    window.removeEventListener('popstate', stop)
    stop()
  }
}
