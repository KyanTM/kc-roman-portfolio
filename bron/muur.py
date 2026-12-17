"""python bron/muur.py"""
import pathlib
import random
import numpy as np
from PIL import Image, ImageDraw

# Muurschildering voor de startpagina: rode panelen, zwarte sokkel, fijne okeren lijnen
random.seed(2)
np.random.seed(2)
W, H = 2048, 1024  # 16 x 8 meter
im = Image.new('RGB', (W, H), '#8a2a1c')
d = ImageDraw.Draw(im)
m = 128
ok, li, zw = '#cf9b4c', '#ead9b8', '#241813'
d.rectangle((0, H - 1.15 * m, W, H), fill=zw)
d.rectangle((0, H - 1.2 * m, W, H - 1.15 * m), fill=ok)
d.rectangle((0, 0, W, 1.2 * m), fill='#6e1f15')
d.rectangle((0, 1.2 * m, W, 1.25 * m), fill=li)
d.rectangle((0, 1.32 * m, W, 1.34 * m), fill=ok)
for x0, x1 in ((.25, 2.6), (2.9, 5.6), (10.4, 13.1), (13.4, 15.75)):
    for o, k, b in ((0, ok, 4), (.14, li, 2)):
        d.rectangle(((x0 + o) * m, (1.6 + o) * m, (x1 - o) * m, H - (1.45 + o) * m), outline=k, width=b)
    cx, cy = (x0 + x1) / 2 * m, H - 3.9 * m
    d.rectangle((x0 * m + 30, H - .95 * m, x1 * m - 30, H - .25 * m), outline='#7a2a1c', width=3)
for x in (2.75, 13.25):  # dunne geschilderde kandelaber tussen de panelen
    d.line((x * m, 1.4 * m, x * m, H - 1.3 * m), fill=ok, width=4)
    for i in range(9):
        y = 1.8 * m + i * .5 * m
        d.polygon([(x * m - 15, y), (x * m, y + 22), (x * m + 15, y), (x * m, y - 8)], fill=li if i % 2 else ok)
a = np.asarray(im).astype(np.float32)
r = np.zeros((H, W), np.float32)
for s, k in ((4, .09), (16, .12), (64, .16), (256, .1)):
    n = Image.fromarray((np.random.rand(H // s + 2, W // s + 2) * 255).astype(np.uint8)).resize((W, H), Image.BICUBIC)
    r += (np.asarray(n) / 255 - .5) * k
a *= 1 + r[..., None]
slijt = np.asarray(Image.fromarray((np.random.rand(90, 180) * 255).astype(np.uint8)).resize((W, H), Image.BICUBIC)) / 255
sl = np.clip((slijt - .94) * 5, 0, .22)[..., None]
a = a * (1 - sl) + np.array([176, 120, 92]) * sl
pathlib.Path('public/beeld').mkdir(exist_ok=True)
Image.fromarray(np.clip(a, 0, 255).astype(np.uint8)).save('public/beeld/muur.webp', quality=80)
