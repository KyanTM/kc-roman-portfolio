import { createRootRoute, HeadContent, Link, Outlet, Scripts } from '@tanstack/react-router'
import { useEffect, useRef } from 'react'
import css from '../stijl.css?url'
import { zonderTaal } from '../adres'
import { TAALNAMEN, tekst, usePad, useTekst } from '../taal'

export const Route = createRootRoute({
  head: () => ({
    meta: [
      { charSet: 'utf-8' },
      { name: 'viewport', content: 'width=device-width, initial-scale=1' },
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
  const t = useTekst()
  return (
    <html lang={t.lang} suppressHydrationWarning>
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
  const t = useTekst()
  return (
    <section className="vertrek verdwaald" data-vertrek="omber">
      <h1>{t.verdwaald.kop}</h1>
      <p className="lead">{t.verdwaald.tekst}</p>
      <Link className="knop" to={t.naar('/')}>{t.verdwaald.knop}</Link>
    </section>
  )
}

function Huis() {
  const t = useTekst()
  // Wissel je van taal, dan blijf je op dezelfde pagina en op dezelfde plaats.
  const pad = zonderTaal(usePad())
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
      <a className="overslaan" href="#inhoud">{t.kop.overslaan}</a>
      <header className="kop">
        <Link className="merk" to={t.naar('/')} aria-label={t.kop.start}>
          <svg viewBox="3 28 506 452" aria-hidden="true"><use href="/logo-donker.svg#laptop" /></svg>
          <span>Kyan Collier</span>
        </Link>
        <nav aria-label={t.kop.menu}>
          {['projecten', 'atelier', 'cv', 'contact'].map((p) => <Link key={p} to={t.naar(`/${p}`)}>{t.kop[p]}</Link>)}
        </nav>
        <nav className="talen" aria-label={t.kop.taal}>
          {TAALNAMEN.map(({ code, naam, lang }) => (
            <Link key={code} to={tekst(code).naar(pad)} resetScroll={false} activeOptions={{ exact: true }} hrefLang={code} lang={lang} aria-label={naam} title={naam}>{code.toUpperCase()}</Link>
          ))}
        </nav>
      </header>
      <main id="inhoud" key={pad}>
        <Outlet />
      </main>
      <footer className="voet" data-vertrek="omber">
        <div className="strook zwart" />
        <div className="voetinhoud">
          <p className="fecit" lang="la">Kyan Collier fecit</p>
          <p className="vertaling">{t.voet}</p>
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
