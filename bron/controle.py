"""Controle van de gebouwde site in Chrome. Start vanuit de hoofdmap:
  npm run build
  python bron/controle.py          alle controles
  python bron/controle.py opgraving cv   alleen die stukken (zie STUKKEN)
  python bron/controle.py ingang   maakt de vaste beelden van de ingang opnieuw
Screenshots komen in bron/controle (niet in Git)."""
import json
import os
import re
import shutil
import subprocess
import sys
import time
from itertools import product
from datetime import datetime
from pathlib import Path
from tempfile import mkdtemp

from PIL import Image, ImageChops, ImageStat
from playwright.sync_api import sync_playwright

UIT = Path('bron/controle')
UIT.mkdir(exist_ok=True)
# Elk stuk heeft een eigen poort, zodat je er een paar naast elkaar kan draaien
STUKKEN = ['schermen', 'schermen-en', 'schermen-fr', 'talen', 'gedrag', 'ochtend', 'middag', 'avond', 'cv', 'muur', 'opgraving', 'opgraving-gsm', 'bloot']
KEUZE = [s for s in STUKKEN if s in sys.argv] or STUKKEN
POORT = 4199 + (STUKKEN.index(KEUZE[0]) if len(KEUZE) < len(STUKKEN) else 0)
URL = f'http://127.0.0.1:{POORT}'
PADEN = ['/', '/projecten', '/projecten/artrium', '/projecten/tismrover', '/projecten/feest-op-tafel', '/projecten/kvv-rauw', '/atelier', '/cv', '/contact', '/404']
fout = []
# De ingang volgt het uur van de bezoeker. Het middagbeeld heeft geen achtervoegsel.
UREN = {'ochtend': 8, 'middag': 13, 'avond': 20}
achter = lambda m: '' if m == 'middag' else '-' + m


def check(ok, tekst):
    if not ok:
        fout.append(tekst)


MEET = '''() => {
 const r = e => e.getBoundingClientRect()
 const zicht = e => e.getClientRects().length && getComputedStyle(e).visibility !== 'hidden'
 const klein = [...document.querySelectorAll('a,button,input')].filter(zicht).filter(e => !e.matches('.overslaan') && (r(e).width < 43.5 || r(e).height < 43.5)).map(e => (e.textContent.trim() || e.ariaLabel || e.id).slice(0, 30) + ' ' + r(e).width.toFixed() + 'x' + r(e).height.toFixed())
 const uit = [...document.querySelectorAll('h1,h2,h3,p,dt,dd,a,button')].filter(zicht).filter(e => !e.matches('.overslaan') && r(e).width > 2 && (r(e).right > innerWidth + 1.5 || r(e).left < -1.5)).map(e => e.textContent.slice(0, 30))
 const lum = c => { const [a, b, d] = c.map(v => { v /= 255; return v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4 }); return .2126 * a + .7152 * b + .0722 * d }
 const kl = s => s.match(/[\\d.]+/g).map(Number)
 const zwak = []
 for (const e of document.querySelectorAll('h1,h2,h3,p,dt,dd,a,button,strong,small,label,legend,output,span')) {
   if (!zicht(e) || e.closest('.welkom, [aria-hidden], .overslaan, :disabled') || ![...e.childNodes].some(n => n.nodeType === 3 && n.data.trim())) continue
   let b = e, g
   while (b) { const c = kl(getComputedStyle(b).backgroundColor); if (c.length < 4 || c[3] > .9) { g = c; break } b = b.parentElement }
   if (!g) continue
   const s = getComputedStyle(e), A = lum(kl(s.color).slice(0, 3)), B = lum(g.slice(0, 3)), k = (Math.max(A, B) + .05) / (Math.min(A, B) + .05)
   const eis = 4.5
   if (k < eis) zwak.push(e.textContent.slice(0, 25) + ' ' + k.toFixed(2))
 }
 return { breed: document.documentElement.scrollWidth > innerWidth, klein, uit, zwak, h1: document.querySelectorAll('h1').length, alt: [...document.images].filter(i => !i.hasAttribute('alt')).length }
}'''


def tokens():
    """Geen losse maten of kleuren buiten tokens.css, en elke gebruikte token bestaat."""
    css, bron = Path('src/stijl.css').read_text('utf-8'), Path('src/tokens.css').read_text('utf-8')
    for nr, regel in enumerate(css.splitlines(), 1):
        regel = re.sub(r'/\*.*?\*/|@media[^{]*|url\([^)]*\)', '', regel)
        for los in re.findall(r'(?<![\w-])-?[\d.]+(?:px|r?em|[sld]?v[wh]|cq\w+|m?s)\b|#[0-9a-fA-F]{3,8}\b|\brgb\(', regel):
            check(False, f'stijl.css:{nr}: losse waarde {los}')
    code = css + ''.join(p.read_text('utf-8') for p in Path('src').rglob('*.js*'))
    bekend = set(re.findall(r'(--[\w-]+)\s*:', bron + css)) | set(re.findall(r"'(--[\w-]+)':", code))
    for naam in sorted(set(re.findall(r'var\((--[\w-]+)', css + bron)) - bekend - {'--p', '--v'}):
        check(False, f'{naam} bestaat niet')


def pagina(br, b, h, intro=False, **kw):
    ctx = br.new_context(viewport={'width': b, 'height': h}, **kw)
    if not intro:
        # Het intro is al gezien in dit bezoek, dan opent de startpagina meteen.
        ctx.add_init_script("sessionStorage.setItem('intro', 'gezien')")
    pg = ctx.new_page()
    pg.on('pageerror', lambda e: fout.append(f'{b}: {str(e)[:200]}'))
    pg.on('console', lambda m: m.type == 'error' and fout.append(f'{b} console: {m.text[:200]}'))
    return pg


def op_uur(pg, m):
    pg.clock.set_fixed_time(datetime(2026, 12, 19, UREN[m]))
    return pg


def ingang(br):
    # Breder dan elk gewoon scherm, zodat de hoogte altijd de grootte bepaalt, net als in de 3D-scène
    for m, (naam, b, h) in product(UREN, (('ingang', 2700, 1000), ('ingang-gsm', 816, 860))):
        pg = op_uur(pagina(br, b, h, intro=True, device_scale_factor=1 if b > 1000 else 2), m)
        pg.goto(URL)
        pg.wait_for_selector('.ingang[data-staat=klaar]', timeout=20000)
        pg.add_style_tag(content='.welkom,.kop{visibility:hidden}.toneel::before{display:none}')
        pg.wait_for_timeout(5000)
        pg.screenshot(path=UIT / 'x.png')
        Image.open(UIT / 'x.png').convert('RGB').save(f'public/beeld/{naam}{achter(m)}.webp', quality=80)
        pg.context.close()


def beheer(*woorden):
    subprocess.run(['node', 'scripts/muur.mjs', *woorden], env=OMGEVING, check=True, stdout=subprocess.DEVNULL)


def muur(br):
    pg, ander = pagina(br, 1280, 900), pagina(br, 390, 844)
    api = URL + '/api/muur'
    grenzen = {'naam': 20, 'rol': 40, 'reden': 140}
    # Ook lange tekst zonder spaties moet op een smalle gsm passen.
    tekst = {'naam': '<b>Test</b>', 'rol': '<i>Rol</i>', 'reden': '<em>Reden</em>'}
    verzonden = []
    pg.on('request', lambda r: r.url == api and r.method == 'POST' and verzonden.append(r))
    pg.goto(URL + '/atelier')
    pg.set_input_files('input[type=file]', 'bron/fotos/hond-zwart.webp')
    pg.click('button:text("Hang aan de muur")', timeout=20000)
    knop = pg.locator('.ophangen [type=submit]')
    pg.wait_for_selector('.ophangen [type=submit]:enabled', timeout=20000)
    for veld, lengte in grenzen.items():
        soort = 'textarea' if veld == 'reden' else 'input'
        invoer = pg.locator(f'.ophangen {soort}[name={veld}]')
        check(invoer.evaluate('e => [e.maxLength, e.required]') == [lengte, False], f'{veld} heeft een verkeerde limiet of is verplicht')
        check(invoer.evaluate('e => e.labels.length && e.offsetHeight >= 44 && e.offsetWidth >= 44'), f'{veld} mist een label of is te klein')
        tekst[veld] = tekst[veld].ljust(lengte, 'x')
        invoer.fill(tekst[veld])
    check(pg.inner_text('#tekens') == '140 / 140', 'de teller van de bezoekreden klopt niet')
    pg.set_viewport_size({'width': 320, 'height': 640})
    check(pg.locator('.ophangen').evaluate('e => e.scrollWidth <= e.clientWidth'), 'het formulier is te breed op gsm')
    pg.set_viewport_size({'width': 1280, 'height': 900})
    knop.click()
    check('Vink eerst' in pg.inner_text('#ophangfout') and not verzonden, 'ophangen lukt zonder toestemming')
    pg.check('.vink input')
    pg.wait_for_timeout(400)
    m = pg.evaluate(MEET)
    check(not (m['klein'] or m['zwak']), f'venster om op te hangen: {m}')
    pg.screenshot(path=UIT / 'ophangen.png')
    knop.click()
    pg.wait_for_selector('.portret[data-id]')
    check(len(verzonden) == 1, 'de muur ontvangt meer dan één verzoek om het mozaïek op te hangen')
    inhoud = verzonden[0].post_data_json
    check(set(inhoud) == {*grenzen, 'akkoord', 'steentjes'}, 'de muur ontvangt andere gegevens dan de steentjes, toestemming en tekstvelden')
    check(inhoud.get('akkoord') is True and all(inhoud.get(k) == v for k, v in tekst.items()), 'de toestemming of tekstvelden ontbreken')
    nr = pg.get_attribute('.portret[data-id]', 'data-id')
    check(pg.request.delete(f'{api}/{nr}', headers={'x-sleutel': 'fout'}).status == 403, 'iemand anders kan een mozaïek weghalen')
    for stuk in ({'naam': 'x', 'akkoord': True, 'steentjes': 'AAAA'}, {'naam': 'x', 'steentjes': ''}, [], {'naam': 'x' * 200000}):
        check(pg.request.post(api, data=json.dumps(stuk), headers={'content-type': 'application/json'}).status == 400, f'de muur aanvaardt {str(stuk)[:60]}')
    for veld, lengte in grenzen.items():
        for waarde in ('x' * (lengte + 1), 123):
            reactie = pg.request.post(api, data={**inhoud, veld: waarde})
            check(reactie.status == 400 and reactie.json().get('code') == veld, f'de muur controleert {veld} niet juist bij {waarde!r}')
    reactie = pg.request.post(api, data={**inhoud, 'akkoord': False})
    check(reactie.status == 400 and reactie.json().get('code') == 'toestemming', 'de muur aanvaardt een mozaïek zonder toestemming')
    beheer()
    ander.goto(URL + '/atelier')
    portret = ander.locator('.portret[data-id]')
    portret.wait_for()
    check(portret.locator('p').all_inner_texts() == list(tekst.values()), 'naam, rol of reden verschijnt niet als gewone tekst')
    check(ander.locator('button:text("Haal weg")').count() == 0, 'iemand anders ziet de knop om een mozaïek weg te halen')
    ander.set_viewport_size({'width': 320, 'height': 640})
    m = ander.evaluate(MEET)
    check(portret.evaluate('e => e.scrollWidth <= e.clientWidth') and not (m['breed'] or m['klein'] or m['uit'] or m['zwak']), f'muur op gsm: {m}')
    ander.set_viewport_size({'width': 390, 'height': 844})
    for wie, naam in ((ander, 'muur-gsm'), (pg, 'muur')):
        wie.reload()
        wie.wait_for_selector('.portret[data-id]')
        wie.locator('.portret[data-id] canvas').scroll_into_view_if_needed()
        wie.wait_for_timeout(2500)
        wie.locator('#muur').screenshot(path=UIT / f'{naam}.png')
    # Met mijn beheerlink kan ik het mozaïek van iemand anders weghalen
    ander.goto(URL + '/atelier#beheer=fout')
    ander.reload()
    ander.on('dialog', lambda d: d.accept())
    ander.click('button:text("Haal weg")')
    ander.wait_for_selector('text=Je kan alleen je eigen')
    fout[:] = [f for f in fout if '403' not in f]
    ander.goto(URL + '/atelier#beheer=' + (Path(OMGEVING['MUUR_MAP']) / 'sleutel.txt').read_text())
    ander.wait_for_function("location.hash === '#muur'")
    ander.click('button:text("Haal weg")')
    ander.wait_for_selector('text=Het mozaïek is weggehaald')
    pg.reload()
    pg.wait_for_selector('.portret.vrij')
    check(pg.locator('.portret[data-id]').count() == 0 and pg.evaluate("localStorage.getItem('mijn-mozaieken')") == '[]', 'een verwijderd mozaïek blijft bij de bezoeker staan')
    # Zonder tekst verschijnt alleen de standaardnaam. De bezoeker kan zijn mozaïek weghalen.
    pg.set_input_files('input[type=file]', 'bron/fotos/hond-zwart.webp')
    pg.click('button:text("Hang aan de muur")', timeout=20000)
    pg.check('.vink input')
    pg.click('.ophangen [type=submit]', timeout=20000)
    pg.wait_for_selector('.portret[data-id]')
    check(pg.locator('.portret[data-id] p').all_inner_texts() == ['Een bezoeker'], 'er blijft lege tekst staan bij een anoniem mozaïek')
    pg.click('.portret[data-id] button')
    pg.wait_for_selector('text=Het mozaïek is weggehaald')
    ander.reload()
    ander.wait_for_selector('.portret.vrij')
    check(ander.locator('.portret[data-id]').count() == 0, 'een weggehaald mozaïek hangt er nog')
    # Een oudere versie gaf alleen de naam door. Elk veld mag ook apart ontbreken.
    for velden in ({}, {'naam': 'Test'}, {'rol': 'Test'}, {'reden': 'Test'}):
        reactie = pg.request.post(api, data={'akkoord': True, 'steentjes': inhoud['steentjes'], **velden})
        check(reactie.status == 201, f'de muur verplicht een optioneel veld bij {velden}')
        if reactie.status != 201:
            continue
        eigen = reactie.json()
        verwacht = {veld: velden.get(veld, '') for veld in grenzen}
        check(pg.request.get(api).json() == [{'id': eigen['id'], **verwacht}], f'de openbare gegevens kloppen niet bij {velden}')
        check(pg.request.delete(f"{api}/{eigen['id']}", headers={'x-sleutel': eigen['sleutel']}).status == 200, 'weghalen met de eigen sleutel lukt niet')
    pg.context.close()
    ander.context.close()
    # Zonder de dienst, bijvoorbeeld op een gewone webhost, blijft de rest werken
    pg = br.new_page()
    pg.route('**/api/muur', lambda r: r.fulfill(status=404, content_type='text/html', body='weg'))
    pg.goto(URL + '/atelier')
    pg.wait_for_selector('#muur .dicht', timeout=5000)
    pg.set_input_files('input[type=file]', 'bron/fotos/hond-zwart.webp')
    pg.click('button:text("Hang aan de muur")', timeout=20000)
    pg.check('.vink input')
    pg.click('.ophangen [type=submit]', timeout=20000)
    pg.wait_for_selector('.ophangen .dicht', timeout=5000)
    pg.wait_for_timeout(400)  # de knop kleurt zacht terug
    m = pg.evaluate(MEET)
    check(not (m['klein'] or m['zwak']), f'melding bij een storing: {m}')
    pg.locator('.ophangen .dicht').scroll_into_view_if_needed()
    pg.screenshot(path=UIT / 'dicht.png')
    pg.set_viewport_size({'width': 320, 'height': 640})
    m = pg.evaluate(MEET)
    check(not (m['breed'] or m['uit']), f'melding bij een storing op gsm: {m}')
    pg.locator('.ophangen .dicht').scroll_into_view_if_needed()
    pg.screenshot(path=UIT / 'dicht-gsm.png')
    pg.unroute('**/api/muur')
    pg.click('.ophangen [type=submit]')
    pg.wait_for_selector('.portret[data-id]', timeout=5000)
    check(pg.locator('.dicht').count() == 0, 'de storing blijft staan als de muur weer werkt')
    pg.set_viewport_size({'width': 1280, 'height': 800})
    pg.close()


def sprong(br, m):
    """Het vaste beeld en de 3D-scène moeten op elke schermmaat en elk uur samenvallen"""
    foto = UIT / f'x-{m}.png'
    for b, h in ((2560, 1080), (1536, 730), (1024, 768), (768, 1024), (390, 844)):
        pg = op_uur(pagina(br, b, h, intro=True), m)
        pg.goto(URL)
        pg.wait_for_selector('.ingang[data-staat=klaar]', timeout=20000)
        pg.add_style_tag(content='.welkom,.kop{visibility:hidden}.toneel::before{display:none}')
        pg.wait_for_timeout(4000)
        beelden = []
        for css in ('.toneel canvas{opacity:1}', '.toneel canvas{display:none}'):
            pg.add_style_tag(content=css)
            pg.screenshot(path=foto)
            beelden.append(Image.open(foto).convert('L').resize((b // 4, h // 4)))
        verschil = ImageStat.Stat(ImageChops.difference(*beelden)).mean[0]
        check(verschil < 5, f'de ingang verspringt op {b}x{h} in de {m}: {verschil:.1f}')
        check(pg.get_attribute('.toneel img', 'src').endswith(f'ingang{achter(m)}.webp'), f'verkeerd vast beeld in de {m}')
        pg.context.close()


def cv(br):
    pg = pagina(br, 1280, 900)
    for taal, bestand in (('', 'Kyan-Collier-CV-2026.pdf'), ('/en', 'Kyan-Collier-CV-2026-EN.pdf'), ('/fr', 'Kyan-Collier-CV-2026-FR.pdf')):
        pg.goto(URL + taal + '/cv')
        with pg.expect_download() as d:
            pg.click('a[download]')
        check(d.value.suggested_filename == bestand and Path(d.value.path()).read_bytes() == Path('public', bestand).read_bytes(), f'{taal}/cv: de gedownloade cv is niet dezelfde als het origineel')
    pg.context.close()


def opgraving(br, maten=((1280, 900),)):
    """De as op het hondenmozaïek: vegen, alles laten wegvegen, opnieuw strooien"""
    deel = lambda pg: int(re.sub(r'\D', '', pg.inner_text('.tafel span')) or 0)
    for b, h in maten:
        pg = pagina(br, b, h, has_touch=b < 800)
        pg.goto(URL)
        pg.wait_for_selector('.opgraving')
        pg.evaluate("document.querySelector('.put').scrollIntoView({block: 'center'})")
        pg.wait_for_selector('.opgraving[data-staat=as] canvas', timeout=5000)
        pg.wait_for_timeout(2600)
        begin = deel(pg)
        check(0 < begin < 20, f'{b}: de eerste veeg over de ogen klopt niet: {begin}')
        m = pg.evaluate(MEET)
        check(not (m['breed'] or m['klein'] or m['uit'] or m['zwak']), f'{b} opgraving: {m}')
        r = pg.locator('.put').bounding_box()
        if b > 800:
            pg.mouse.move(r['x'] + r['width'] * .1, r['y'] + r['height'] * .7)
            pg.mouse.move(r['x'] + r['width'] * .9, r['y'] + r['height'] * .7, steps=20)
        else:
            # Met een vinger: opzij vegen haalt as weg, naar beneden vegen scrolt gewoon
            cdp = pg.context.new_cdp_session(pg)
            for stap in ('horizontaal', 'verticaal'):
                voor, hoogte = deel(pg), pg.evaluate('scrollY')
                for i in range(13):
                    x = r['x'] + r['width'] * (.1 + .8 * i / 12 if stap == 'horizontaal' else .5)
                    y = r['y'] + r['height'] * .7 - (15 * i if stap == 'verticaal' else 0)
                    cdp.send('Input.dispatchTouchEvent', {'type': 'touchMove' if i else 'touchStart', 'touchPoints': [{'x': x, 'y': y}]})
                    pg.wait_for_timeout(16)
                cdp.send('Input.dispatchTouchEvent', {'type': 'touchEnd', 'touchPoints': []})
                pg.wait_for_timeout(300)
                if stap == 'verticaal':
                    check(pg.evaluate('scrollY') > hoogte + 60, 'de opgraving houdt het scrollen op gsm tegen')
                else:
                    check(deel(pg) > voor + 5 and pg.evaluate('scrollY') == hoogte, 'vegen met een vinger werkt niet')
        pg.wait_for_timeout(200)
        check(deel(pg) > begin + 5, f'{b}: vegen haalt geen as weg')
        # Met het toetsenbord: de knop doet alles, en dezelfde knop strooit er opnieuw as over
        pg.focus('.opgraving button')
        pg.keyboard.press('Enter')
        pg.wait_for_selector('.opgraving[data-staat=vrij]', timeout=12000)
        check('ligt vrij' in pg.inner_text('.opgraving [role=status]') and pg.evaluate("document.activeElement.matches('.opgraving button')"), 'het einde van de opgraving wordt niet gemeld')
        pg.reload()
        pg.wait_for_selector('.opgraving')
        pg.evaluate("document.querySelector('.put').scrollIntoView({block: 'center'})")
        pg.wait_for_selector('.opgraving[data-staat=vrij]', timeout=5000)
        pg.click('.opgraving button')
        pg.wait_for_selector('.opgraving[data-staat=as]')
        pg.wait_for_timeout(2600)
        check(deel(pg) == 0, 'er ligt niet opnieuw as')
        # De knop staat onder het mozaïek. Na een klik moet je het vegen kunnen zien, ook op een laag scherm.
        pg.set_viewport_size({'width': b, 'height': 600})
        pg.evaluate("document.querySelector('.opgraving button').scrollIntoView({block: 'center'})")
        pg.click('.opgraving button')
        pg.wait_for_timeout(1300)
        check(pg.evaluate("""() => {
          const r = document.querySelector('.put').getBoundingClientRect()
          return r.height > innerHeight ? Math.abs(r.top) < 3 : r.top >= 0 && r.bottom <= innerHeight
        }"""), f'{b}: na een klik zie je het vegen niet')
        pg.wait_for_selector('.opgraving[data-staat=vrij]', timeout=12000)
        # Klikken terwijl de as nog valt: daarna begint het vegen alsnog
        pg.click('.opgraving button')
        pg.wait_for_timeout(500)
        pg.click('.opgraving button')
        pg.wait_for_timeout(300)
        pg.wait_for_selector('.opgraving[data-staat=vrij]', timeout=14000)
        pg.context.close()

def opgraving_gsm(br):
    opgraving(br, ((320, 640),))


def bloot(br):
    # Zonder JavaScript, met minder beweging of zonder WebGL ligt het mozaïek gewoon bloot
    for kw in ({'java_script_enabled': False}, {'reduced_motion': 'reduce'}, {}):
        pg = pagina(br, 1280, 900, **kw)
        if not kw:
            pg.add_init_script('HTMLCanvasElement.prototype.getContext = () => null')
        pg.goto(URL)
        pg.wait_for_timeout(400)
        pg.locator('.put').scroll_into_view_if_needed()
        pg.wait_for_timeout(600)
        check(pg.locator('.opgraving[data-staat=bloot]').count() == 1 and pg.locator('.opgraving button, .as canvas').count() == 0 and 'Pas op voor de hond' in pg.inner_text('.tafel'), f'het mozaïek ligt niet bloot: {kw or "zonder WebGL"}')
        pg.context.close()


def schermen(br, taal=''):
    for b, h in ((1440, 900), (1920, 1080), (1024, 640), (768, 1024), (390, 844), (320, 640)):
        pg = pagina(br, b, h, has_touch=b < 800)
        for pad in (taal + p for p in PADEN):
            pg.goto(URL + pad)
            pg.wait_for_timeout(350)
            m = pg.evaluate(MEET)
            check(m['h1'] == 1 and not m['alt'], f'{b} {pad}: h1 of alt')
            check(not (m['breed'] or m['klein'] or m['uit'] or m['zwak']), f'{b} {pad}: {m}')
        pg.context.close()


def schermen_en(br):
    schermen(br, '/en')


def schermen_fr(br):
    schermen(br, '/fr')


def talen(br):
    """Elke pagina bestaat in drie talen, en je kan overal wisselen zonder je plaats te verliezen"""
    woorden = {'': ('nl-BE', 'Projecten'), '/en': ('en-GB', 'Projects'), '/fr': ('fr-BE', 'Projets')}
    pg = pagina(br, 1280, 800, java_script_enabled=False)
    for pad in PADEN[:-1]:
        titels, teksten = set(), []
        for taal, (lang, woord) in woorden.items():
            pg.goto(URL + taal + pad)
            k = pg.evaluate("""() => ({ lang: document.documentElement.lang, titel: document.title, uitleg: document.querySelector('meta[name=description]')?.content,
              vast: document.querySelector('link[rel=canonical]')?.href, versies: [...document.querySelectorAll('link[rel=alternate]')].map(l => l.hreflang + ' ' + new URL(l.href).pathname),
              nu: document.querySelector('.talen [aria-current=page]')?.lang, links: [...document.querySelectorAll('a[href^="/"]:not(.talen a):not([download])')].map(a => a.getAttribute('href')) })""")
            staart = pad.rstrip('/') + '/'
            check(k['lang'] == lang == k['nu'], f'{taal}{pad}: verkeerde taal {k["lang"]}, {k["nu"]}')
            check(k['vast'] == 'https://kyancollier.be' + taal + staart, f'{taal}{pad}: canonieke link {k["vast"]}')
            check(k['versies'] == ['nl ' + staart, 'en /en' + staart, 'fr /fr' + staart, 'x-default ' + staart], f'{taal}{pad}: talen {k["versies"]}')
            check(woord in pg.inner_text('.kop'), f'{taal}{pad}: het menu is niet vertaald')
            vreemd = [h for h in k['links'] if (not h.startswith(taal + '/') if taal else h.startswith(('/en/', '/fr/')))]
            check(not vreemd, f'{taal}{pad}: links naar een andere taal {vreemd}')
            titels.add((k['titel'], k['uitleg']))
            teksten.append({z.strip() for z in pg.inner_text('main').splitlines() if len(z.split()) > 5})
        check(len(titels) == 3, f'{pad}: titel of beschrijving is niet vertaald')
        check(not (teksten[0] & (teksten[1] | teksten[2]) or teksten[1] & teksten[2]), f'{pad}: niet vertaald: {teksten[0] & (teksten[1] | teksten[2]) or teksten[1] & teksten[2]}')
    pg.context.close()

    pg = pagina(br, 1280, 800)
    pg.goto(URL + '/projecten/artrium')
    pg.wait_for_timeout(600)
    pg.evaluate('scrollTo(0, 500)')
    pg.evaluate("document.querySelector('.talen [lang=en-GB]').click()")
    pg.wait_for_url('**/en/projecten/artrium/')
    pg.wait_for_timeout(500)
    check(pg.evaluate("document.documentElement.lang === 'en-GB' && document.title === 'Artrium | Kyan Collier'") and 'From paper to museum' in pg.inner_text('main'), 'wisselen naar Engels vertaalt de pagina niet')
    check(pg.evaluate('Math.abs(scrollY - 500) < 60'), 'je verliest je plaats als je van taal wisselt')
    # Een poort openen blijft in dezelfde taal
    pg.click('.volgende .knop')
    pg.wait_for_url('**/en/projecten/tismrover/', timeout=6000)
    pg.wait_for_selector('.doorgang', state='detached', timeout=8000)
    pg.focus('.talen [lang=fr-BE]')
    pg.keyboard.press('Enter')
    pg.wait_for_url('**/fr/projecten/tismrover/')
    pg.wait_for_timeout(300)
    check(pg.evaluate("document.activeElement.matches('.talen [lang=fr-BE]')"), 'de focus verdwijnt als je van taal wisselt')
    pg.go_back()
    pg.wait_for_url('**/en/projecten/tismrover/')
    # De prijs volgt de schrijfwijze van de taal
    pg.goto(URL + '/en/projecten/feest-op-tafel')
    pg.wait_for_timeout(400)
    pg.click('[aria-label="10 cents more"]')
    check('€5.30' in pg.inner_text('.dessert'), 'Engelse prijs')
    # Je mozaïek blijft staan als je van taal wisselt, en een foutmelding wordt mee vertaald
    pg.goto(URL + '/en/atelier')
    pg.set_input_files('input[type=file]', 'package.json')
    pg.wait_for_selector('text=This is not a photo')
    pg.click('.talen [lang=fr-BE]')
    pg.wait_for_selector('text=Ce n’est pas une photo')
    pg.set_input_files('input[type=file]', 'public/beeld/hond-licht.webp')
    pg.wait_for_selector('.werkbank[data-staat=klaar]', timeout=20000)
    pg.click('.talen [lang=nl-BE]')
    pg.wait_for_url(URL + '/atelier/')
    check(pg.locator('.werkbank[data-staat=klaar]').count() == 1 and 'steentjes gelegd' in pg.inner_text('.teller'), 'je mozaïek verdwijnt als je van taal wisselt')
    # Een onbekende pagina krijgt de foutpagina in de juiste taal
    for pad, zin in (('/bestaat-niet', 'dichtgemetseld'), ('/en/nope', 'bricked up'), ('/fr/rien/ici', 'murée'), ('/nl', 'dichtgemetseld'), ('/en/projecten/nope', 'bricked up')):
        a = pg.goto(URL + pad)
        pg.wait_for_timeout(300)
        check(a.status == 404 and zin in pg.inner_text('h1'), f'{pad}: {a.status} {pg.inner_text("h1")}')
    fout[:] = [f for f in fout if '404' not in f or 'console' not in f]
    pg.context.close()

    # Tijdens het intro kan je ook wisselen, en daarna opent de poort gewoon
    pg = pagina(br, 1280, 800, intro=True)
    pg.goto(URL)
    pg.wait_for_selector('.ingang[data-staat=klaar]', timeout=20000)
    pg.click('.talen [lang=fr-BE]')
    pg.wait_for_url(URL + '/fr/')
    pg.wait_for_timeout(400)
    check(pg.locator('.ingang').is_visible() and pg.evaluate("document.querySelector('#atrium').inert"), 'het intro verdwijnt als je van taal wisselt')
    pg.click('text=Ouvrir la porte')
    pg.wait_for_selector('.ingang', state='detached', timeout=20000)
    check(pg.evaluate("!document.querySelector('#atrium').inert && document.activeElement.matches('main h1')"), 'na het intro in het Frans klopt de startpagina niet')
    pg.context.close()


def gedrag(br):
    # Alle inhoud staat in de HTML, ook zonder JavaScript
    pg = pagina(br, 1280, 800, java_script_enabled=False)
    for pad, tekst in (('/', 'Portfolio Kyan Collier'), ('/projecten', 'KVV Rauw'), ('/projecten/artrium', 'Scan je ticket'), ('/cv', 'Latijn-Wiskunde'), ('/contact', 'contact@kyancollier.be')):
        pg.goto(URL + pad)
        check(tekst in pg.inner_text('main'), f'zonder JS ontbreekt: {tekst}')
        # Wat een zoekmachine nodig heeft: een eigen titel, een beschrijving, één h1 en een vast adres
        kop = pg.evaluate("""() => ({
          titel: document.title, uitleg: document.querySelector('meta[name=description]')?.content,
          h1: document.querySelectorAll('h1').length, adres: document.querySelector('link[rel=canonical]')?.href })""")
        check(kop['titel'] and kop['uitleg'] and kop['h1'] == 1 and (kop['adres'] or '').endswith(pad.rstrip('/') + '/'), f'zonder JS mist {pad}: {kop}')
    pg.goto(URL + '/projecten')
    pg.click('.gevel >> nth=1')
    check(pg.url.rstrip('/').endswith('tismrover'), 'zonder JS opent de poort niet')
    pg.context.close()

    # Op een trage verbinding scrol je al voor de JavaScript er is. De pagina blijft dan staan, ook als je later teruggaat.
    pg, tegen, gescrold = pagina(br, 1280, 800), [], []
    pg.route('**/assets/*.js', lambda r: r.continue_() if gescrold else tegen.append(r))
    pg.goto(URL + '/projecten/artrium/', wait_until='domcontentloaded')
    pg.mouse.move(640, 400)
    pg.mouse.wheel(0, 700)
    pg.wait_for_function('scrollY > 600')
    gescrold.append(True)
    for r in tegen:
        r.continue_()
    pg.wait_for_function("Object.keys(document.querySelector('main')).some((k) => k.startsWith('__react'))")
    pg.wait_for_timeout(500)
    check(pg.evaluate('scrollY > 600'), 'de pagina springt terug naar boven als je al scrolt tijdens het laden')
    pg.evaluate("document.querySelector('.kop [href=\"/cv/\"]').click()")
    pg.wait_for_url('**/cv/')
    pg.wait_for_timeout(500)
    check(pg.evaluate('scrollY < 5'), 'een nieuwe pagina begint niet bovenaan')
    pg.go_back()
    pg.wait_for_url('**/projecten/artrium/')
    pg.wait_for_timeout(500)
    check(pg.evaluate('scrollY > 600'), 'je verliest je plaats als je teruggaat')
    pg.context.close()

    pg = pagina(br, 1280, 800, intro=True)
    pg.goto(URL)
    pg.wait_for_selector('.ingang[data-staat=klaar]', timeout=20000)
    # Het intro ligt over de startpagina. Alleen het menu en het intro zijn bereikbaar.
    check(pg.evaluate("document.querySelector('#atrium').inert && !document.querySelector('.kop').inert"), 'achter het intro kan je de pagina nog bedienen')
    check(pg.locator('text=Toon het 3D-model').count() == 0, 'de knop voor het 3D-model staat er nog')
    check(pg.locator('text=Sla de intro over').count() == 0, 'de knop om het intro over te slaan staat er nog')
    pg.click('text=Open de poort')
    # Na de vlucht door de zuilengang valt het laatste beeld als mozaïek uiteen.
    pg.wait_for_selector('.ingang[data-breekt]', timeout=12000)
    pg.wait_for_selector('.ingang', state='detached', timeout=12000)
    check(pg.evaluate("document.activeElement.matches('main h1') && scrollY < 5 && !document.querySelector('#atrium').inert"), 'de poort brengt je niet bovenaan de startpagina')
    # Een tweede keer in hetzelfde bezoek opent de startpagina meteen.
    pg.reload()
    pg.wait_for_timeout(500)
    check(pg.locator('.ingang').count() == 0, 'het intro komt terug bij herladen')
    # Een poort openen met het toetsenbord
    pg.focus('.gevel >> nth=2')
    pg.keyboard.press('Enter')
    pg.wait_for_timeout(500)
    check(pg.locator('.gevel.open').count() == 1, 'de deur gaat niet open')
    pg.wait_for_url('**/feest-op-tafel/', timeout=6000)
    pg.wait_for_timeout(500)
    check(pg.evaluate('document.activeElement.textContent') == 'Feest op Tafel' and pg.evaluate('scrollY') < 5, 'focus of scroll na een stap')
    pg.fill('#tiramisu', 'veel')
    check('tussen 0' in pg.inner_text('#prijsfout'), 'geen foutmelding bij een verkeerde prijs')
    pg.fill('#tiramisu', '6,40')
    check('6,40' in pg.inner_text('.dessert'), 'de prijs wordt niet aangepast')
    pg.fill('#tiramisu', '99,89')
    pg.click('[aria-label="10 cent meer"]')
    check(pg.input_value('#tiramisu') == '99,99' and pg.is_disabled('[aria-label="10 cent meer"]'), 'bovengrens prijs')
    pg.fill('#tiramisu', '0,09')
    check(pg.is_disabled('[aria-label="10 cent minder"]'), 'ondergrens prijs')
    pg.click('.kijker .podium')
    check(pg.locator('dialog[open]').count() == 1, 'vergroten werkt niet')
    pg.keyboard.press('Escape')
    pg.go_back()
    pg.wait_for_timeout(1500)
    check(pg.url.rstrip('/') == URL, 'terug gaan werkt niet')
    pg.goto(URL + '/projecten/artrium')
    pg.locator('.ticketpoort').scroll_into_view_if_needed()
    pg.wait_for_timeout(5500)
    pg.focus('.ticketpoort input')
    pg.keyboard.press('End')
    check('ingang' in pg.inner_text('.ticketpoort label'), 'de schuif van de poort werkt niet')
    pg.goto(URL + '/projecten/kvv-rauw')
    pg.click('text=Speler 10')
    check('Speler 10' in pg.inner_text('.koppel'), 'datamodel werkt niet')
    pg.click('.wissel .verder')
    pg.wait_for_url('**/artrium/')
    pg.click('.wissel .terug')
    pg.wait_for_url('**/kvv-rauw/')
    pg.click('.wissel .overzicht')
    pg.wait_for_selector('.gevels')
    pg.locator('.gevel').first.click()
    pg.wait_for_selector('.doorgang .tableau')
    pg.keyboard.press('Escape')
    pg.wait_for_selector('.doorgang', state='detached')
    check(pg.url.rstrip('/').endswith('/projecten'), 'Escape annuleert de stap niet')
    pg.locator('.gevel').nth(1).click()
    pg.wait_for_url('**/tismrover/', timeout=6000)
    pg.wait_for_selector('.doorgang .ploeg', state='attached', timeout=4000)
    check(pg.locator('.doorgang .drager').count() == 2, 'de dragers ontbreken')
    pg.keyboard.press('Escape')
    pg.wait_for_selector('.doorgang', state='detached')
    check(pg.evaluate("getComputedStyle(document.querySelector('.projectkop h1')).opacity === '1'"), 'titel blijft verborgen na Escape')
    pg.click('.volgende .knop')
    pg.wait_for_url('**/feest-op-tafel/', timeout=6000)
    pg.wait_for_selector('.doorgang', state='detached')
    check(pg.inner_text('h1') == 'Feest op Tafel', 'de verkeerde kamer ging open')

    # Atelier: eigen bestand, fout en opnieuw
    pg.goto(URL + '/atelier')
    pg.set_input_files('input[type=file]', 'bron/fotos/kyan.webp')
    pg.wait_for_selector('.werkbank[data-staat=leggen]', timeout=20000)
    check(not pg.locator('text=Bewaar als afbeelding').count(), 'download tijdens het leggen')
    pg.wait_for_selector('.werkbank[data-staat=klaar]', timeout=20000)
    check(int(''.join(c for c in pg.inner_text('.teller') if c.isdigit()) or 0) > 2000, 'er worden te weinig steentjes gelegd')
    pg.screenshot(path=UIT / 'atelier.png')
    with pg.expect_download() as d:
        pg.click('text=Bewaar als afbeelding')
    check(d.value.suggested_filename == 'mijn-mozaiek.png', 'bewaren werkt niet')
    pg.set_input_files('input[type=file]', 'content.md' if Path('content.md').exists() else 'package.json')
    pg.wait_for_selector('.werkbank[data-staat=fout]', timeout=5000)
    pg.set_input_files('input[type=file]', 'public/beeld/hond-licht.webp')
    pg.wait_for_selector('.werkbank[data-staat=klaar]', timeout=20000)
    pg.context.close()

    # Beschikbare ruimte in een laag browservenster bij 200% zoom
    pg = pagina(br, 631, 352, intro=True)
    pg.goto(URL)
    pg.wait_for_selector('.ingang[data-staat=klaar]', timeout=20000)
    pg.focus('.welkom button')
    pg.wait_for_timeout(300)
    check(pg.evaluate("""() => {
      const r = document.activeElement.getBoundingClientRect()
      return r.top >= 0 && r.bottom <= innerHeight + 1
    }"""), 'Open de poort valt weg bij inzoomen')
    pg.context.close()

    # Minder beweging: geen lange scroll, deuren openen meteen
    pg = pagina(br, 1280, 800, intro=True, reduced_motion='reduce')
    pg.goto(URL)
    pg.wait_for_timeout(300)
    check(pg.locator('.ingang').count() == 0, 'intro bij minder beweging')
    pg.locator('.gevel').first.click()
    pg.wait_for_url('**/artrium/', timeout=3000)
    check(pg.locator('.doorgang').count() == 0, 'toch een overgang bij minder beweging')
    pg.context.close()


if 'ingang' not in sys.argv:
    tokens()
# De controle schrijft in een tijdelijke muur, niet in de echte
OMGEVING = {**os.environ, 'MUUR_MAP': mkdtemp()}
server = subprocess.Popen(['node', 'scripts/server.mjs', str(POORT)], stdout=subprocess.DEVNULL, env=OMGEVING)
time.sleep(1)
try:
    with sync_playwright() as p:
        br = p.chromium.launch(channel='chrome', args=['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'])
        ingang(br) if 'ingang' in sys.argv else [sprong(br, s) if s in UREN else globals()[s.replace('-', '_')](br) for s in KEUZE]
        br.close()
finally:
    server.terminate()
    shutil.rmtree(OMGEVING['MUUR_MAP'], ignore_errors=True)
if 'ingang' not in sys.argv:
    print('\n'.join(fout) if fout else 'alles in orde')
    sys.exit(bool(fout))
