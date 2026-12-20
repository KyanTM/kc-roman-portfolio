// Twee dragers in profiel. De handen blijven op de balk, de benen
// scharnieren aan de heup en de knie. Alle maten zijn SVG-coördinaten.
function been(achter) {
  return `<g class="been ${achter ? 'achter' : 'voor'}" fill="${achter ? 'var(--skin-shade)' : 'var(--skin)'}">
    <path d="M37 92Q35 108 44 131Q48 138 55 131L60 93Z"/>
    <g class="kuit">
      <path d="M44 127Q39 137 44 149L46 165L44 171L47 174H68Q71 171 64 169L53 164L55 130Q49 123 44 127Z"/>
      <path fill="var(--color-umber)" d="M44 170Q58 174 68 171L70 175H44Z"/>
      <path fill="none" stroke-width="2" d="M44 146L54 151L45 157L53 161M54 145L44 151L53 157L46 161M50 165L58 172M60 168V172"/>
    </g>
  </g>`
}

function drager(voorop) {
  return `<svg class="drager ${voorop ? 'eerste' : 'tweede'}" viewBox="0 0 100 180" stroke="var(--color-dark)" stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round">
    <ellipse cx="48" cy="175" rx="43" ry="4" fill="var(--room-shadow)" opacity=".48" stroke="none"/>
    ${been(true)}${been(false)}
    <path fill="var(--skin-shade)" d="M55 51L72 34L75 11L73 6L78 3L85 6L83 15L82 39L65 63Z"/>
    <path fill="var(--skin)" d="M41 49L45 36Q35 13 59 17L65 25L65 30L69 35L65 36L64 43Q63 46 56 45L57 53L46 58Z"/>
    <path fill="var(--color-umber)" d="M42 37Q37 36 38 31Q33 28 37 23Q35 18 42 17Q42 11 49 14Q54 9 59 14Q65 12 66 17Q71 21 65 25L57 23L54 33Q49 27 48 32L49 37Z"/>
    <path d="M39 24Q51 17 64 21" stroke="var(--color-ochre)" stroke-width="3" fill="none"/>
    <path d="M59 28L64 27M61 30H62M65 39H62" fill="none"/>
    ${voorop ? '' : '<path fill="var(--color-umber)" d="M54 33L59 38L65 37L65 46L60 50L54 44Z"/>'}
    <path fill="var(--tunic)" d="M39 44L54 50L63 43L71 53L61 62L59 77L73 109Q57 116 25 111L35 80L32 62L25 53Z"/>
    <path fill="var(--tunic-shadow)" stroke="none" d="M34 59L51 75L38 71L44 79L35 105L29 109L36 79ZM57 81L68 108L60 110ZM43 90L47 108H41Z"/>
    <path fill="none" stroke="var(--trim)" stroke-width="3" d="M55 51L52 76M53 82L58 111M28 105Q49 108 70 104M61 48L67 56"/>
    <path fill="var(--color-umber)" d="M34 75L60 74V81L34 82Z"/>
    <path fill="var(--color-ochre)" d="M53 74H60V81H53Z"/>
    <path fill="var(--skin)" d="M42 48Q40 42 35 40L23 31L26 12L30 8L29 3L21 2L17 7L13 34Q13 38 17 41L32 56Q43 58 42 48Z"/>
    <path fill="none" stroke="var(--skin-shade)" stroke-width="3" d="M17 33L20 13M19 36L32 46"/>
    <path fill="none" stroke="var(--color-ochre)" stroke-width="3" d="M16 16L25 17"/>
    <path fill="none" stroke-width="1" d="M21 5V9M25 5V9M78 6V10M81 6V10"/>
  </svg>`
}

// De balk steunt op vier handen. Het midden volgt de onderrand van het mozaïek.
function maakDragers(kamer) {
  const ploeg = document.createElement('div')
  ploeg.className = 'ploeg'
  ploeg.innerHTML = `<div class="draagbalk"></div>${drager(false)}${drager(true)}`
  kamer.append(ploeg)
  return ploeg
}

export async function bouwOp({ laag, kamer, kunst, animeer, duur }) {
  const kop = document.querySelector('.projectkop')
  if (!kop) return
  const doel = kop.querySelector('.mozaiek')
  const van = kunst.getBoundingClientRect()
  const naar = doel.getBoundingClientRect()
  const ploeg = maakDragers(kamer)
  const hoogte = ploeg.querySelector('.drager').getBoundingClientRect().height
  const dx = naar.left + naar.width / 2 - (van.left + van.width / 2)
  const dy = naar.top + naar.height / 2 - (van.top + van.height / 2)
  const schaal = naar.width / van.width
  const onder = naar.top > van.top && Math.abs(dx) < van.width / 2
  const til = Math.min(hoogte * 0.18, van.bottom + hoogte - innerHeight * 0.9)
  const taken = []
  const zet = (el, reeks) => taken.push(animeer(el, reeks, duur))
  const verplaats = (x, y) => `translate(${x}px, ${y}px)`
  const vlot = 'ease-in-out'
  const baan = onder ? [
    [0, 0, 0, 1], [0.13, 0, 0, 1], [0.29, 0, -til, 1],
    [0.79, dx, dy, schaal], [1, dx, dy, schaal],
  ] : [
    [0, 0, 0, 1], [0.13, 0, 0, 1], [0.26, dx * 0.06, -til, 1],
    [0.66, dx * 0.94, -til, Math.min(1, schaal)],
    [0.84, dx, dy, schaal], [1, dx, dy, schaal],
  ]
  zet(kunst, baan.map(([offset, x, y, s]) => ({
    offset, transform: `${verplaats(x, y)} scale(${s})`, easing: vlot,
  })))
  const rand = (y, s) => y + van.width * s / 2
  zet(ploeg, baan.map(([offset, x, y, s]) => ({
    offset, transform: verplaats(x, rand(y, s) + (offset === 0 || offset === 1 ? hoogte * 0.34 : 0)),
    opacity: offset === 0 || offset === 1 ? 0 : 1, easing: vlot,
  })))
  const balk = ploeg.querySelector('.draagbalk')
  balk.style.width = van.width + 'px'
  zet(balk, baan.map(([offset, , , s]) => ({ offset, scale: `${s} 1`, easing: vlot })))
  for (const [i, man] of ploeg.querySelectorAll('.drager').entries()) {
    zet(man, baan.map(([offset, , , s]) => ({
      offset, transform: verplaats((i ? 1 : -1) * van.width * s * 0.32, 0), easing: vlot,
    })))
    for (const [j, been] of man.querySelectorAll('.been').entries()) {
      const pas = Array.from({ length: 25 }, (_, n) => {
        const hoek = Math.sin(n * Math.PI / 4) * (j ? 1 : -1) * (i ? 1 : -1)
        return { offset: 0.12 + n * 0.03, hoek }
      })
      zet(been, pas.map(({ offset, hoek }) => ({ offset, transform: `rotate(${-hoek * 24}deg)` })))
      zet(been.querySelector('.kuit'), pas.map(({ offset, hoek }) => ({ offset, transform: `rotate(${Math.max(0, -hoek) * 32}deg)` })))
    }
  }
  // De echte HTML komt tevoorschijn. Het mozaïek staat nooit dubbel in beeld.
  zet(doel, [{ opacity: 0 }, { opacity: 0, offset: 0.84 }, { opacity: 1, offset: 0.9 }, { opacity: 1 }])
  zet(kunst, [{ opacity: 1 }, { opacity: 1, offset: 0.89 }, { opacity: 0, offset: 0.94 }, { opacity: 0 }])
  // De vloer blijft staan tot de dragers de overkant bereikt hebben.
  zet(kamer.querySelector('.achterwand'), [
    { clipPath: 'inset(0 0 0)' },
    { clipPath: 'inset(0 0 0)', offset: 0.19, easing: 'ease-in-out' },
    { clipPath: 'inset(80% 0 0)', offset: 0.57 },
    { clipPath: 'inset(80% 0 0)', offset: 0.69, easing: 'ease-in-out' },
    { clipPath: 'inset(100% 0 0)', offset: 0.91 },
    { clipPath: 'inset(100% 0 0)' },
  ])
  zet(kamer.querySelector('.zuilen'), [{ scale: 1 }, { scale: 2, offset: 0.51 }, { scale: 2 }])
  zet(kop.querySelector('.feiten'), [
    { clipPath: 'inset(0 100% 0 0)' },
    { clipPath: 'inset(0 100% 0 0)', offset: 0.51, easing: 'ease-out' },
    { clipPath: 'inset(0 0 0 0)', offset: 0.72 },
    { clipPath: 'inset(0 0 0 0)' },
  ])
  const delen = [kop.querySelector('h1'), kop.querySelector('.lead'), ...kop.querySelectorAll('.feiten > div')]
  delen.forEach((el, i) => {
    const begin = Math.min(0.79, (onder ? 0.43 : 0.4) + i * 0.058)
    zet(el, [
      { opacity: 0, transform: 'translateY(45%)' },
      { opacity: 0, transform: 'translateY(45%)', offset: begin, easing: 'ease-out' },
      { opacity: 1, transform: 'translateY(0)', offset: begin + 0.2 },
      { opacity: 1, transform: 'translateY(0)' },
    ])
  })
  laag.classList.add('bouwen')
  await Promise.all(taken)
}
