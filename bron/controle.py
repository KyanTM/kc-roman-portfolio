"""Controle van de gebouwde site in Chrome. Start vanuit de hoofdmap:
  npm run build
  python bron/controle.py          alle controles
  python bron/controle.py ingang   maakt de vaste beelden van de ingang opnieuw
Screenshots komen in bron/controle (niet in Git)."""
import re
import subprocess
import sys
import time
from pathlib import Path

from PIL import Image
from playwright.sync_api import sync_playwright

UIT = Path('bron/controle')
UIT.mkdir(exist_ok=True)
POORT = 4199
URL = f'http://127.0.0.1:{POORT}'
PADEN = ['/', '/projecten', '/projecten/artrium', '/projecten/tismrover', '/projecten/feest-op-tafel', '/projecten/kvv-rauw', '/atelier', '/cv', '/contact', '/404']
fout = []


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
   if (!zicht(e) || e.closest('.welkom, .kop.over, [aria-hidden], .overslaan, :disabled') || ![...e.childNodes].some(n => n.nodeType === 3 && n.data.trim())) continue
   let b = e, g
   while (b) { const c = kl(getComputedStyle(b).backgroundColor); if (c.length < 4 || c[3] > .9) { g = c; break } b = b.parentElement }
   if (!g) continue
   const s = getComputedStyle(e), A = lum(kl(s.color).slice(0, 3)), B = lum(g.slice(0, 3)), k = (Math.max(A, B) + .05) / (Math.min(A, B) + .05)
   const px = parseFloat(s.fontSize), eis = px >= 24 || (px >= 18.66 && +s.fontWeight >= 700) ? 3 : 4.5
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
    for naam in sorted(set(re.findall(r'var\((--[\w-]+)', css + bron)) - bekend - {'--p'}):
        check(False, f'{naam} bestaat niet')


def pagina(br, b, h, **kw):
    ctx = br.new_context(viewport={'width': b, 'height': h}, **kw)
    pg = ctx.new_page()
    pg.on('pageerror', lambda e: fout.append(f'{b}: {str(e)[:200]}'))
    pg.on('console', lambda m: m.type == 'error' and fout.append(f'{b} console: {m.text[:200]}'))
    return pg


def ingang(br):
    for naam, b, h in (('ingang', 1600, 900), ('ingang-gsm', 430, 860)):
        pg = pagina(br, b, h, device_scale_factor=1 if b > 700 else 2)
        pg.goto(URL)
        pg.wait_for_selector('.ingang[data-staat=klaar]', timeout=20000)
        pg.add_style_tag(content='.welkom,.kop{visibility:hidden}.toneel::before{display:none}')
        pg.wait_for_timeout(5000)
        pg.screenshot(path=UIT / 'x.png')
        Image.open(UIT / 'x.png').convert('RGB').save(f'public/beeld/{naam}.webp', quality=82)
        pg.context.close()


def alles(br):
    for b, h in ((1440, 900), (1920, 1080), (1024, 640), (768, 1024), (390, 844), (320, 640)):
        pg = pagina(br, b, h, has_touch=b < 800)
        for pad in PADEN:
            pg.goto(URL + pad)
            pg.wait_for_timeout(350)
            m = pg.evaluate(MEET)
            check(m['h1'] == 1 and not m['alt'], f'{b} {pad}: h1 of alt')
            check(not (m['breed'] or m['klein'] or m['uit'] or m['zwak']), f'{b} {pad}: {m}')
        pg.context.close()

    # Alle inhoud staat in de HTML, ook zonder JavaScript
    pg = pagina(br, 1280, 800, java_script_enabled=False)
    for pad, tekst in (('/', 'Van Latijn naar code'), ('/projecten', 'KVV Rauw'), ('/projecten/artrium', 'Scan je ticket'), ('/cv', 'Latijn-Wiskunde'), ('/contact', 'contact@kyancollier.be')):
        pg.goto(URL + pad)
        check(tekst in pg.inner_text('main'), f'zonder JS ontbreekt: {tekst}')
    pg.goto(URL + '/projecten')
    pg.click('.gevel >> nth=1')
    check(pg.url.rstrip('/').endswith('tismrover'), 'zonder JS opent de poort niet')
    pg.context.close()

    pg = pagina(br, 1280, 800)
    pg.goto(URL)
    pg.wait_for_selector('.ingang[data-staat=klaar]', timeout=20000)
    pg.click('text=Toon het 3D-model')
    check(pg.get_attribute('[aria-pressed]', 'aria-pressed') == 'true', '3D-model blijft uit')
    pg.click('text=Open de poort')
    pg.wait_for_timeout(5200)
    check(pg.evaluate('document.activeElement.id') == 'atrium', 'de poort brengt je niet binnen')
    # Een poort openen met het toetsenbord
    pg.focus('.gevel >> nth=2')
    pg.keyboard.press('Enter')
    pg.wait_for_timeout(500)
    check(pg.locator('.gevel.open').count() == 1, 'de deur gaat niet open')
    pg.wait_for_url('**/feest-op-tafel', timeout=6000)
    pg.wait_for_timeout(500)
    check(pg.evaluate('document.activeElement.textContent') == 'Feest op Tafel' and pg.evaluate('scrollY') < 5, 'focus of scroll na een stap')
    pg.fill('#tiramisu', 'veel')
    check('tussen 0' in pg.inner_text('#prijsfout'), 'geen foutmelding bij een verkeerde prijs')
    pg.fill('#tiramisu', '6,40')
    check('6,40' in pg.inner_text('.dessert'), 'de prijs wordt niet aangepast')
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

    # Atelier: voorbeeld, eigen bestand, fout
    pg.goto(URL + '/atelier')
    pg.click('text=Gebruik mijn bosfoto')
    pg.wait_for_selector('.werkbank[data-staat=klaar]', timeout=20000)
    pg.wait_for_timeout(3000)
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

    # Minder beweging: geen lange scroll, deuren openen meteen
    pg = pagina(br, 1280, 800, reduced_motion='reduce')
    pg.goto(URL)
    check(pg.evaluate("document.querySelector('.ingang').offsetHeight") <= 820, 'rustige ingang is te lang')
    pg.locator('.gevel').first.click()
    pg.wait_for_url('**/artrium', timeout=3000)
    pg.context.close()


if 'ingang' not in sys.argv:
    tokens()
server = subprocess.Popen(['node', 'scripts/server.mjs', str(POORT)], stdout=subprocess.DEVNULL)
time.sleep(1)
try:
    with sync_playwright() as p:
        br = p.chromium.launch(channel='chrome', args=['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'])
        ingang(br) if 'ingang' in sys.argv else alles(br)
        br.close()
finally:
    server.terminate()
if 'ingang' not in sys.argv:
    print('\n'.join(fout) if fout else 'alles in orde')
    sys.exit(bool(fout))
