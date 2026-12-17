"""Zet de renders en het lettertype om voor de site. python bron/omzetten.py"""
from pathlib import Path
from PIL import Image
from fontTools import subset

R, U = Path('bron/renders'), Path('public/beeld')
U.mkdir(parents=True, exist_ok=True)
for p in sorted([*R.glob('gevel-*.png'), *R.glob('deur-*.png'), R / 'mijlpaal.png']):
    im = Image.open(p).convert('RGBA')
    if p.stem == 'mijlpaal':
        im = im.crop(im.getbbox())
    im.save(U / f'{p.stem}.webp', quality=84, method=6)
    if p.stem.startswith('gevel'):
        im.resize((560, 840), Image.LANCZOS).save(U / f'{p.stem}-560.webp', quality=86, method=6)
    print(p.stem, im.size, (U / f'{p.stem}.webp').stat().st_size // 1024, 'kB')

# Kleine mozaïeken voor achter de deuren en in de lijst op de startpagina
for n in ('artrium', 'rover', 'feest', 'kvv'):
    Image.open(f'public/mozaiek/{n}.webp').resize((440, 440), Image.LANCZOS).save(f'public/mozaiek/{n}-klein.webp', quality=84, method=6)

Path('public/font').mkdir(exist_ok=True)
subset.main(['bron/fonts/Cinzel.ttf', '--unicodes=U+0020-007E,U+00A0-00FF', '--flavor=woff2', '--output-file=public/font/cinzel.woff2'])
