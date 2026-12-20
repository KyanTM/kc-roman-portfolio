"""Maakt de bronbeelden voor de mozaïeken: onderwerp uitgeknipt, rustige achtergrond erachter.

python bron/uitknippen.py. Schrijft naar bron/beelden. Daarna: npm run mozaieken
"""
import pathlib
import cv2
import numpy as np
from PIL import Image, ImageDraw, ImageFont

R = pathlib.Path(__file__).resolve().parent
FOTOS = R / 'fotos'
UIT = R / 'beelden'
UIT.mkdir(exist_ok=True)
ZWART = (37, 27, 23)
# Mijn hoofd, de jas en de hond op het portret van 700 bij 933, met de klok mee vanaf de kruin
OMTREK = [
    (330, 101), (360, 101), (385, 106), (410, 114), (430, 123), (452, 142), (475, 165), (490, 187), (499, 215), (502, 245),
    (502, 280), (497, 302), (487, 317), (492, 326), (492, 340), (487, 360), (476, 380), (466, 400), (461, 414), (451, 414),
    (447, 417), (443, 430), (460, 458), (467, 480), (469, 505), (487, 502), (502, 505), (508, 495), (517, 479), (531, 493),
    (533, 503), (560, 517), (580, 533), (600, 550), (613, 563), (620, 583), (630, 610), (633, 630), (644, 643), (648, 677),
    (656, 702), (651, 730), (650, 767), (653, 780), (650, 807), (640, 813), (638, 843), (623, 858), (638, 887), (632, 933),
    (0, 933), (0, 608), (38, 592), (52, 585), (58, 565), (62, 540), (60, 520), (67, 492), (80, 478), (85, 455), (92, 430),
    (98, 412), (103, 402), (112, 402), (130, 412), (147, 422), (163, 435), (170, 432), (187, 424), (205, 419), (205, 407),
    (202, 397), (194, 400), (185, 392), (182, 375), (172, 355), (165, 337), (164, 320), (167, 309), (169, 305), (165, 285),
    (163, 260), (162, 235), (164, 220), (164, 200), (175, 180), (195, 165), (215, 145), (232, 125), (247, 111), (275, 109), (300, 102),
]


def lees(p):
    return cv2.imdecode(np.fromfile(str(p), np.uint8), cv2.IMREAD_COLOR)


def knip(im, hint):
    """hint tekent op een masker: 0 achtergrond, 1 zeker onderwerp, 2 misschien niet, 3 misschien wel"""
    m = hint(np.full(im.shape[:2], cv2.GC_PR_BGD, np.uint8)).astype(np.uint8)
    cv2.grabCut(im, m, None, np.zeros((1, 65)), np.zeros((1, 65)), 8, cv2.GC_INIT_WITH_MASK)
    a = np.where((m == 1) | (m == 3), 255, 0).astype(np.uint8)
    n, l, st, _ = cv2.connectedComponentsWithStats(a)
    a = np.where(l == 1 + np.argmax(st[1:, 4]), 255, 0).astype(np.uint8)
    a = cv2.morphologyEx(a, cv2.MORPH_CLOSE, np.ones((7, 7), np.uint8))
    return cv2.GaussianBlur(a, (5, 5), 0)


def schaal(im, b):
    return cv2.resize(im, (b, round(im.shape[0] * b / im.shape[1])), interpolation=cv2.INTER_AREA)


def op(im, a, kleur):
    f = a[..., None] / 255
    return (im * f + np.array(kleur[::-1]) * (1 - f)).astype(np.uint8)


def contrast(im, c=2.4, s=1.15):
    lab = cv2.cvtColor(im, cv2.COLOR_BGR2LAB)
    lab[..., 0] = cv2.createCLAHE(c, (6, 6)).apply(lab[..., 0])
    hsv = cv2.cvtColor(cv2.cvtColor(lab, cv2.COLOR_LAB2BGR), cv2.COLOR_BGR2HSV).astype(np.float32)
    hsv[..., 1] = np.clip(hsv[..., 1] * s, 0, 255)
    return cv2.cvtColor(hsv.astype(np.uint8), cv2.COLOR_HSV2BGR)


def bewaar(naam, im):
    cv2.imencode('.png', im)[1].tofile(str(UIT / f'{naam}.png'))


def ellips(m, v, *e):
    for (x, y, rx, ry) in e:
        cv2.ellipse(m, (x, y), (rx, ry), 0, 0, 360, v, -1)
    return m


def vlak(m, v, *p):
    cv2.fillPoly(m, [np.array(p)], v)
    return m


def letters(d, tekst, x, y, maat, kleur, breed):
    f = ImageFont.truetype(str(R / 'fonts' / 'Cinzel.ttf'), maat)
    f.set_variation_by_axes([900])
    w = [d.textlength(c, f) for c in tekst]
    ruimte = (breed - sum(w)) / (len(tekst) - 1)
    x -= breed / 2
    for c, b in zip(tekst, w):
        d.text((x, y), c, kleur, f, 'lm', stroke_width=2, stroke_fill=kleur)
        x += b + ruimte


def kader(im, kleur, grond, cel=10):
    """Een meander rond het beeld. Eén cel is ongeveer één steentje breed."""
    d = ImageDraw.Draw(im)
    b, h = im.size
    z = cel * 8
    for x0, y0, x1, y1 in ((0, 0, b, z), (0, h - z, b, h), (0, 0, z, h), (b - z, 0, b, h)):
        d.rectangle((x0, y0, x1, y1), fill=grond)

    def band(lengte, punt):
        n = round(lengte / (cel * 6))
        e = lengte / n / 6
        for i in range(n):
            p = [(0, 5), (0, 0), (4, 0), (4, 3), (2, 3)]
            p = [punt((i * 6 + u + .5) * e, (v + 1.5) * cel) for u, v in p]
            q = [punt((i * 6 + .5) * e, 6.5 * cel), punt((i * 6 + 6.5) * e, 6.5 * cel)]
            for lijn in (p, q):
                d.line(lijn, fill=kleur, width=cel)
                for x, y in lijn:
                    d.rectangle((x - cel / 2, y - cel / 2, x + cel / 2 - 1, y + cel / 2 - 1), fill=kleur)
    L, K = b - 2 * z, h - 2 * z
    band(L, lambda u, v: (z + u, v))
    band(L, lambda u, v: (b - z - u, h - v))
    band(K, lambda u, v: (v, h - z - u))
    band(K, lambda u, v: (b - v, z + u))
    for x, y in ((z / 2, z / 2), (b - z / 2, z / 2), (z / 2, h - z / 2), (b - z / 2, h - z / 2)):
        d.rectangle((x - 2.6 * cel, y - 2.6 * cel, x + 2.6 * cel, y + 2.6 * cel), fill=kleur)
        d.rectangle((x - 1.5 * cel, y - 1.5 * cel, x + 1.5 * cel, y + 1.5 * cel), fill=grond)
        d.rectangle((x - .5 * cel, y - .5 * cel, x + .5 * cel, y + .5 * cel), fill=kleur)
    d.rectangle((0, 0, b - 1, h - 1), outline=kleur, width=cel // 2)
    return np.array(im)


def tiramisu():
    # Tiramisu op een marmeren bord
    t = lees(FOTOS / 'desserts.webp')[152:439, 438:814]
    t = cv2.resize(t, None, fx=2, fy=2, interpolation=cv2.INTER_CUBIC)
    # De bovenste punt en de donkere onderkant hebben bijna dezelfde kleur
    # als de cacao op het bord. Volg daarom de rand van het gebak zelf.
    rand = [(48, 80), (54, 72), (158, 16), (173, 12), (189, 14),
            (325, 63), (333, 72), (332, 92), (335, 104), (332, 125),
            (334, 139), (331, 154), (332, 171), (215, 247), (204, 246),
            (48, 183), (45, 170), (48, 148), (46, 134), (49, 114)]
    ta = np.zeros(t.shape[:2], np.uint8)
    cv2.fillPoly(ta, [np.array(rand) * 2], 255)
    ta = cv2.GaussianBlur(ta, (5, 5), 0)
    groen = (77, 106, 69)
    k = Image.new('RGB', (800, 800), groen)
    d = ImageDraw.Draw(k)
    d.ellipse((115, 330, 685, 665), fill=(185, 165, 138))
    d.ellipse((115, 315, 685, 640), fill=(240, 232, 218))
    d.ellipse((165, 350, 635, 610), fill=(212, 196, 170))
    d.ellipse((140, 332, 660, 624), outline=(169, 130, 73), width=7)
    d.ellipse((190, 375, 610, 577), fill=(178, 152, 120))
    t = Image.fromarray(contrast(t, 1.6, 1.25)[..., ::-1])
    k.paste(t.resize((600, 458)), (92, 118), Image.fromarray(ta).resize((600, 458)))
    bewaar('feest', kader(k, (236, 226, 208), groen)[..., ::-1])

def main():
    # Portret met hond: 700 breed
    k = schaal(lees(FOTOS / 'kyan.webp'), 700)
    h, b = k.shape[:2]

    # De omtrek is met de hand overgetekend. Automatisch uitknippen nam mijn slaap en oor mee weg.
    a = vlak(np.zeros((h, b), np.uint8), 255, *OMTREK)
    a = cv2.GaussianBlur(a, (9, 9), 0)
    a = np.where(a > 127, 255, 0).astype(np.uint8)
    # Aan de rand schijnt de witte lucht door het haar. Neem daar de kleur van net binnen de rand.
    binnen = cv2.erode(a, np.ones((9, 9), np.uint8))
    _, dichtst = cv2.distanceTransformWithLabels(255 - binnen, cv2.DIST_L2, 5, labelType=cv2.DIST_LABEL_PIXEL)
    ys, xs = np.where(binnen > 0)
    kleur = np.zeros((dichtst.max() + 1, 3), np.uint8)
    kleur[dichtst[ys, xs]] = k[ys, xs]
    rand = np.where(binnen[..., None] > 0, k, kleur[dichtst])
    k = np.where(binnen[..., None] > 0, k, cv2.GaussianBlur(rand, (5, 5), 0))
    # Een donkere achtergrond, anders trekt het contrast het haar grijs
    k = contrast(op(k, a, (90, 80, 75)), 2, 1.2)
    # Tegenlicht maakt de buitenkant van mijn haar grijs. Daar wordt het weer donkerbruin.
    diep = cv2.distanceTransform(a, cv2.DIST_L2, 5)
    licht = cv2.cvtColor(k, cv2.COLOR_BGR2GRAY).astype(np.float32)
    haar = np.clip((46 - diep) / 14, 0, 1) * np.clip((190 - licht) / 40, 0, 1)
    haar *= np.clip((308 - np.arange(h)) / 12, 0, 1)[:, None]
    haar = cv2.GaussianBlur(haar.astype(np.float32), (7, 7), 0)[..., None]
    k = (k * (1 - haar) + k * np.array((.46, .5, .56)) * haar).astype(np.uint8)
    bewaar('kyan', op(k, cv2.GaussianBlur(a, (3, 3), 0), (124, 36, 24)))
    # Het gezicht en de kop van de hond krijgen kleinere steentjes
    f = ellips(np.zeros((h, b), np.uint8), 255, (333, 270, 180, 180), (195, 545, 130, 130))
    bewaar('kyan-fijn', f)

    z = schaal(lees(FOTOS / 'hond-zwart.webp'), 700)

    def hint(m):
        m[:] = 2
        m[:70] = 0
        m[:560, :60] = 0
        m[:560, 600:] = 0
        ellips(m, 3, (350, 450, 230, 380))
        ellips(m, 1, (370, 380, 110, 140), (330, 720, 170, 180))
        vlak(m, 0, (0, 0), (110, 0), (125, 500), (125, 640), (112, 760), (92, 900), (0, 940))
        vlak(m, 0, (525, 300), (700, 300), (700, 555), (600, 555), (545, 470))
        return m
    a = knip(z, hint)
    wit = (236, 226, 208)
    b = op(contrast(z, 2.2, 1.1), a, wit)[40:800]
    k = Image.new('RGB', (860, 1040), wit)
    k.paste(Image.fromarray(b[..., ::-1]), (80, 80))
    d = ImageDraw.Draw(k)
    d.rectangle((80, 830, 780, 960), fill=wit)
    d.rectangle((80, 828, 780, 838), fill=ZWART)
    letters(d, 'CAVE CANEM', 430, 900, 88, ZWART, 640)
    bewaar('hond', kader(k, ZWART, wit)[..., ::-1])
    f = np.zeros((1040, 860), np.uint8)
    ellips(f, 255, (450, 440, 150, 180))
    f[845:955, 100:760] = 255
    bewaar('hond-fijn', f)

    r = schaal(lees(FOTOS / 'rover.webp'), 1000)

    def hint(m):
        m[:] = 0
        vlak(m, 3, (150, 250), (200, 190), (300, 130), (440, 140), (560, 170), (680, 250), (690, 340), (580, 420), (560, 535), (440, 563), (205, 563), (160, 380))
        vlak(m, 1, (508, 4), (629, 67), (500, 132), (470, 165), (445, 290), (425, 285), (455, 150), (497, 4))
        vlak(m, 1, (215, 220), (470, 180), (520, 340), (540, 480), (440, 520), (240, 540), (180, 300))
        return m
    a = knip(r, hint)
    def leg(im, masker, kleur, rand, hoog, dy=0):
        '''Zet een uitgeknipt beeld in het midden van een vierkant met een rand'''
        ys, xs = np.where(masker > 127)
        im, masker = im[ys.min():ys.max(), xs.min():xs.max()], masker[ys.min():ys.max(), xs.min():xs.max()]
        s = hoog / im.shape[0]
        m = (round(im.shape[1] * s), hoog)
        k = Image.new('RGB', (800, 800), kleur)
        k.paste(Image.fromarray(im[..., ::-1]).resize(m, Image.LANCZOS), ((800 - m[0]) // 2, (800 - m[1]) // 2 + dy), Image.fromarray(masker).resize(m, Image.LANCZOS))
        return kader(k, rand, kleur)[..., ::-1]

    def render(naam):
        p = np.array(Image.open(R / 'renders' / f'{naam}.png').convert('RGBA'))
        return p[..., :3][..., ::-1].copy(), p[..., 3].copy()

    bewaar('rover', leg(contrast(r, 2.4, 1.5), a, wit, (111, 63, 44), 560))
    e, ea = render('embleem')
    bewaar('artrium', leg(contrast(e, 1.2, 1.2), ea, (124, 36, 24), (236, 226, 208), 625))
    bl, ba = render('bal')
    bewaar('kvv', leg(bl, ba, (185, 130, 49), ZWART, 440))

    tiramisu()

    # Een strook meander als grens tussen twee vertrekken. De zijkanten sluiten op elkaar aan.
    for naam, kl, gr in (('rand-rood', (124, 36, 24), (236, 226, 208)), ('rand-zwart', ZWART, (217, 169, 79))):
        k = Image.new('RGB', (1200 + 160, 240), gr)
        bewaar(naam, kader(k, kl, gr)[0:80, 80:1280][..., ::-1])


if __name__ == '__main__':
    main()
