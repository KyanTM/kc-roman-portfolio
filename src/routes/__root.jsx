import { createRootRoute, HeadContent, Link, Outlet, Scripts, useRouterState } from '@tanstack/react-router'
import { useEffect, useRef } from 'react'
import css from '../stijl.css?url'

export const Route = createRootRoute({
  head: () => ({
    meta: [
      { charSet: 'utf-8' },
      { name: 'viewport', content: 'width=device-width, initial-scale=1' },
      { title: 'Kyan Collier | Achter elke poort een project' },
      { name: 'description', content: 'Portfolio van Kyan Collier, student Application Development & AI aan Thomas More in Geel. Achter elke Romeinse poort zit een project.' },
      { name: 'theme-color', content: __THEMAKLEUR__ },
    ],
    links: [
      { rel: 'stylesheet', href: css },
      { rel: 'icon', href: '/logo.svg', type: 'image/svg+xml' },
    ],
  }),
  shellComponent: Document,
  component: Huis,
  notFoundComponent: Verdwaald,
})

function Document({ children }) {
  return (
    <html lang="nl-BE">
      <head>
        <HeadContent />
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  )
}

export function Verdwaald() {
  return (
    <section className="vertrek verdwaald" data-vertrek="omber">
      <h1>Deze poort is dichtgemetseld</h1>
      <p className="lead">De pagina die je zoekt, bestaat niet of niet meer.</p>
      <Link className="knop" to="/">Ga terug naar de ingang</Link>
    </section>
  )
}

function Huis() {
  const pad = useRouterState({ select: (s) => s.resolvedLocation?.pathname ?? s.location.pathname })
  const vorig = useRef(pad)
  // Na een stap naar een andere pagina staat de focus op de nieuwe titel
  useEffect(() => {
    if (vorig.current === pad) return
    vorig.current = pad
    const kop = document.querySelector('main h1')
    kop?.setAttribute('tabindex', '-1')
    kop?.focus({ preventScroll: true })
  }, [pad])
  return (
    <>
      <a className="overslaan" href="#inhoud">Naar de inhoud</a>
      <header className={`kop ${pad === '/' ? 'over' : ''}`}>
        <Link className="merk" to="/" aria-label="Kyan Collier, naar de startpagina">
          <svg viewBox="28 40 456 412" aria-hidden="true"><use href="/logo.svg#temple" /><use href="/logo.svg#monogram" /></svg>
          <span>Kyan Collier</span>
        </Link>
        <nav aria-label="Hoofdnavigatie">
          <Link to="/projecten">Projecten</Link>
          <Link to="/atelier">Atelier</Link>
          <Link to="/cv">Cv</Link>
          <Link to="/contact">Contact</Link>
        </nav>
      </header>
      <main id="inhoud" key={pad}>
        <Outlet />
      </main>
      <footer className="voet" data-vertrek="omber">
        <div className="strook zwart" />
        <div className="voetinhoud">
          <p className="fecit" lang="la">Kyan Collier fecit</p>
          <p className="vertaling">Zo ondertekende een Romeinse mozaïeklegger zijn werk. Het betekent “Kyan Collier maakte dit”.</p>
          <ul>
            <li><a href="mailto:contact@kyancollier.be">contact@kyancollier.be</a></li>
            <li><a href="https://github.com/KyanTM">GitHub</a></li>
            <li><a href="https://www.linkedin.com/in/kyan-collier/">LinkedIn</a></li>
          </ul>
        </div>
      </footer>
    </>
  )
}
