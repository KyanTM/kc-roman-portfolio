"""Rendert de gevels, de deuren en de bronbeelden, en exporteert mijn tempelpoort.

blender -b --factory-startup -P bron/poorten.py -- bron/artrium [onderdeel] [samples]
Onderdelen: poort, embleem, bal, gevel-artrium, gevel-tismrover, gevel-feest, gevel-kvv, deuren, mijlpaal
De poort wordt daarna kleiner gemaakt: npx gltfpack -i bron/renders/poort.glb -o public/model/poort.glb -cc -kn
"""
import math
import pathlib
import sys
import bpy
from mathutils import Vector

ARG = sys.argv[sys.argv.index('--') + 1:]
BRON = pathlib.Path(ARG[0]).resolve()
WAT = ARG[1] if len(ARG) > 1 else 'alles'
SAMPLES = int(ARG[2]) if len(ARG) > 2 else 96
R = pathlib.Path(__file__).resolve().parents[1]
UIT = R / 'bron' / 'renders'
UIT.mkdir(exist_ok=True)
FONT = str(R / 'bron' / 'fonts' / 'Cinzel.ttf')


def rgb(h, f=1):
    c = [int(h[i:i + 2], 16) / 255 for i in (1, 3, 5)]
    return (*[(v / 12.92 if v <= .04045 else ((v + .055) / 1.055) ** 2.4) * f for v in c], 1)


def leeg():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    s = bpy.context.scene
    s.render.engine = 'CYCLES'
    s.cycles.samples = SAMPLES
    s.cycles.use_denoising = True
    s.cycles.max_bounces = 5
    s.render.film_transparent = True
    s.view_settings.view_transform = 'AgX'
    s.view_settings.look = 'AgX - Medium High Contrast'
    w = bpy.data.worlds.new('w')
    s.world = w
    w.use_nodes = True
    w.node_tree.nodes['Background'].inputs[0].default_value = (.62, .7, .85, 1)
    w.node_tree.nodes['Background'].inputs[1].default_value = .55
    return s


def zon(kracht=4.2, hoek=(48, -8, -38)):
    d = bpy.data.lights.new('zon', 'SUN')
    d.energy = kracht
    d.angle = .012
    d.color = (1, .87, .7)
    o = bpy.data.objects.new('zon', d)
    o.rotation_euler = [math.radians(a) for a in hoek]
    bpy.context.collection.objects.link(o)


def camera(b, h, px, z=None, y=-12):
    s = bpy.context.scene
    c = bpy.data.cameras.new('c')
    c.type = 'ORTHO'
    c.ortho_scale = max(b, h)
    o = bpy.data.objects.new('c', c)
    o.location = (0, y, h / 2 if z is None else z)
    o.rotation_euler = (math.pi / 2, 0, 0)
    bpy.context.collection.objects.link(o)
    s.camera = o
    s.render.resolution_x = px
    s.render.resolution_y = round(px * h / b)
    return o


def render(naam):
    s = bpy.context.scene
    s.render.filepath = str(UIT / f'{naam}.png')
    s.render.image_settings.file_format = 'PNG'
    s.render.image_settings.color_mode = 'RGBA'
    bpy.ops.render.render(write_still=True)
    print('KLAAR', naam)


# --- materialen -------------------------------------------------------------
MAT = {}


def mat(naam, kleur, ruw=.7, vlek=.25, schaal=3, hobbel=.15, metaal=0, vuil=.5, soort=None, kleur2=None):
    if naam in MAT:
        try:
            MAT[naam].name
            return MAT[naam]
        except ReferenceError:
            pass
    m = bpy.data.materials.new(naam)
    m.use_nodes = True
    t = m.node_tree
    N = t.nodes
    L = t.links.new
    b = N['Principled BSDF']
    b.inputs['Roughness'].default_value = ruw
    b.inputs['Metallic'].default_value = metaal
    co = N.new('ShaderNodeTexCoord').outputs['Object']
    geo = N.new('ShaderNodeNewGeometry').outputs['Position']
    n = N.new('ShaderNodeTexNoise')
    n.inputs['Scale'].default_value = schaal
    n.inputs['Detail'].default_value = 9
    n.inputs['Roughness'].default_value = .62
    L(geo, n.inputs['Vector'])
    hoogte = n.outputs[0]

    def meng(fac, a, c, soort='MIX', f=1):
        x = N.new('ShaderNodeMix')
        x.data_type = 'RGBA'
        x.blend_type = soort
        x.clamp_factor = True
        if hasattr(fac, 'is_output'):
            L(fac, x.inputs[0])
        else:
            x.inputs[0].default_value = fac
        for v, i in ((a, 6), (c, 7)):
            if hasattr(v, 'is_output'):
                L(v, x.inputs[i])
            else:
                x.inputs[i].default_value = v
        return x.outputs[2]

    def helling(v, a, c):
        r = N.new('ShaderNodeMapRange')
        r.inputs[1].default_value, r.inputs[2].default_value = a, c
        L(v, r.inputs[0])
        return r.outputs[0]
    basis = rgb(kleur)
    if soort in ('baksteen', 'blokken'):
        sep = N.new('ShaderNodeSeparateXYZ')
        L(geo, sep.inputs[0])
        com = N.new('ShaderNodeCombineXYZ')
        tel = N.new('ShaderNodeMath')
        L(sep.outputs[0], tel.inputs[0])
        L(sep.outputs[1], tel.inputs[1])
        L(tel.outputs[0], com.inputs[0])
        L(sep.outputs[2], com.inputs[1])
        k = N.new('ShaderNodeTexBrick')
        L(com.outputs[0], k.inputs['Vector'])
        k.inputs['Scale'].default_value = 1
        bb, hh, vv = (.27, .062, .008) if soort == 'baksteen' else (.95, .46, .008)
        k.inputs['Brick Width'].default_value = bb
        k.inputs['Row Height'].default_value = hh
        k.inputs['Mortar Size'].default_value = vv
        k.inputs['Mortar Smooth'].default_value = .3
        k.inputs['Color1'].default_value = basis
        k.inputs['Color2'].default_value = rgb(kleur2)
        k.inputs['Mortar'].default_value = rgb('#8f7d68' if soort == 'baksteen' else '#75664f')
        basis = k.outputs[0]
        inv = N.new('ShaderNodeMath')
        inv.operation = 'MULTIPLY_ADD'
        L(k.outputs[1], inv.inputs[0])
        inv.inputs[1].default_value = -1.3
        L(n.outputs[0], inv.inputs[2])
        hoogte = inv.outputs[0]
    elif soort == 'hout':
        mp = N.new('ShaderNodeMapping')
        mp.inputs['Scale'].default_value = (14, 14, .9)
        L(geo, mp.inputs[0])
        L(mp.outputs[0], n.inputs['Vector'])
    elif soort == 'marmer':
        w = N.new('ShaderNodeTexNoise')
        w.inputs['Scale'].default_value = schaal * .5
        w.inputs['Detail'].default_value = 12
        w.inputs['Distortion'].default_value = 1.6
        L(geo, w.inputs['Vector'])
        ab = N.new('ShaderNodeMath')
        ab.operation = 'SUBTRACT'
        L(w.outputs[0], ab.inputs[0])
        ab.inputs[1].default_value = .5
        ab2 = N.new('ShaderNodeMath')
        ab2.operation = 'ABSOLUTE'
        L(ab.outputs[0], ab2.inputs[0])
        basis = meng(helling(ab2.outputs[0], .018, 0), basis, rgb(kleur2 or '#8d857e'), f=.5)
    # vlekken
    c = meng(helling(n.outputs[0], .35, .75), basis, (1 - vlek, 1 - vlek * 1.05, 1 - vlek * 1.15, 1), 'MULTIPLY')
    if vuil:
        ao = N.new('ShaderNodeAmbientOcclusion')
        ao.inputs['Distance'].default_value = .22
        ao.samples = 8
        c = meng(helling(ao.outputs[1], .95, .35), c, (1 - vuil * .75, 1 - vuil * .85, 1 - vuil, 1), 'MULTIPLY')
    L(c, b.inputs['Base Color'])
    if hobbel:
        bu = N.new('ShaderNodeBump')
        bu.inputs['Strength'].default_value = hobbel
        bu.inputs['Distance'].default_value = .02
        L(hoogte, bu.inputs['Height'])
        L(bu.outputs[0], b.inputs['Normal'])
    MAT[naam] = m
    return m


def marmer(): return mat('marmer', '#efe8dc', .42, .16, 2.2, .06, soort='marmer', vuil=.55)
def travertijn(): return mat('travertijn', '#d8c6a6', .85, .42, 5, .45, vuil=.8)
def blokken(): return mat('blokken', '#d3bf9d', .88, .38, 4, .5, soort='blokken', kleur2='#c2ab86', vuil=.7)
def baksteen(): return mat('baksteen', '#a05a3e', .9, .42, 3, .6, soort='baksteen', kleur2='#7f412c', vuil=.6)
def brons(): return mat('brons', '#4f6b58', .5, .45, 6, .2, metaal=.55, vuil=.8)
def goud(): return mat('goud', '#c8962f', .34, .3, 8, .1, metaal=.9, vuil=.6)
def pleister(naam, k): return mat(naam, k, .8, .34, 1.7, .16, vuil=.45)
def hout(naam, k): return mat(naam, k, .6, .5, 2, .35, soort='hout', vuil=.7)
def pannen(): return mat('pannen', '#b4593a', .85, .4, 6, .3, vuil=.7)
def plavei(): return mat('plavei', '#6d6259', .85, .4, 4, .5, soort='blokken', kleur2='#584e47', vuil=.6)


# --- vormen -----------------------------------------------------------------
def mesh(naam, v, f, m, glad=False, rand=0):
    me = bpy.data.meshes.new(naam)
    me.from_pydata(v, [], f)
    me.validate()
    me.update()
    o = bpy.data.objects.new(naam, me)
    bpy.context.collection.objects.link(o)
    me.materials.append(m)
    if glad:
        for p in me.polygons:
            p.use_smooth = True
    if rand:
        mod = o.modifiers.new('b', 'BEVEL')
        mod.width = rand
        mod.segments = 2
        mod.limit_method = 'ANGLE'
    return o


def blok(x, y, z, b, d, h, m, rand=.012):
    """x midden, y voorkant, z onderkant"""
    X, Y, Z = (x - b / 2, x + b / 2), (y, y + d), (z, z + h)
    v = [(X[i], Y[j], Z[k]) for i in (0, 1) for j in (0, 1) for k in (0, 1)]
    return mesh('blok', v, [(0, 1, 3, 2), (4, 6, 7, 5), (0, 4, 5, 1), (2, 3, 7, 6), (0, 2, 6, 4), (1, 5, 7, 3)], m, rand=rand)


def prisma(punten, y, d, m, rand=.008):
    n = len(punten)
    v = [(x, y, z) for x, z in punten] + [(x, y + d, z) for x, z in punten]
    f = [tuple(range(n)), tuple(range(2 * n - 1, n - 1, -1))] + [(i, n + i, n + (i + 1) % n, (i + 1) % n) for i in range(n)]
    o = mesh('prisma', v, f, m, rand=rand)
    bpy.context.view_layer.objects.active = o
    o.select_set(True)
    bpy.ops.object.mode_set(mode='EDIT')
    bpy.ops.mesh.select_all(action='SELECT')
    bpy.ops.mesh.normals_make_consistent(inside=False)
    bpy.ops.object.mode_set(mode='OBJECT')
    o.select_set(False)
    return o


def draai(x, y, profiel, m, n=48, cannel=0):
    """Draait een profiel [(straal, z)] rond. cannel: aantal groeven in de schacht"""
    v, f = [], []
    n = cannel * 8 if cannel else n
    for r, z, *g in profiel:
        for i in range(n):
            a = 2 * math.pi * i / n
            rr = r - (g[0] * abs(math.sin(a * cannel / 2)) ** .7 if g and cannel else 0)
            v.append((x + rr * math.cos(a), y + rr * math.sin(a), z))
    for k in range(len(profiel) - 1):
        for i in range(n):
            f.append((k * n + i, k * n + (i + 1) % n, (k + 1) * n + (i + 1) % n, (k + 1) * n + i))
    f.append(tuple(range((len(profiel) - 1) * n, len(profiel) * n)))
    return mesh('draai', v, f, m, glad=True)


def zuil(x, y, z, r, h, m, cannel=0, orde='toscaans'):
    blok(x, y - r * 1.45, z, r * 2.9, r * 2.9, r * .45, m)
    z0 = z + r * .45
    draai(x, y, [(r * 1.42, z0), (r * 1.48, z0 + r * .15), (r * 1.38, z0 + r * .3), (r * 1.15, z0 + r * .36), (r * 1.22, z0 + r * .5), (r * 1.1, z0 + r * .62), (r, z0 + r * .7)], m)
    top = z + h - r * (1.15 if orde == 'toscaans' else 2)
    g = r * .13 if cannel else 0
    draai(x, y, [(r, z0 + r * .7, 0), (r, z0 + r * .95, g), (r * .99, z + h * .4, g), (r * .86, top - r * .25, g), (r * .86, top, 0)], m, cannel=cannel)
    if orde == 'toscaans':
        draai(x, y, [(r * .86, top), (r * 1, top + r * .06), (r * 1, top + r * .16), (r * .88, top + r * .2), (r * .88, top + r * .42), (r * 1.28, top + r * .75)], m)
        blok(x, y - r * 1.35, top + r * .75, r * 2.7, r * 2.7, r * .4, m)
    else:  # bladkapiteel
        draai(x, y, [(r * .86, top), (r * .98, top + r * .07), (r * .86, top + r * .14), (r * .9, top + r), (r * 1.2, top + r * 1.6)], m)
        for rij, (n, hh, rr) in enumerate(((8, .75, 1), (8, 1.35, 1.08))):
            for i in range(n):
                a = 2 * math.pi * (i + rij / 2) / n
                c, s = math.cos(a), math.sin(a)
                v, f = [], []
                for k in range(7):
                    t = k / 6
                    b = r * .34 * math.sin(math.pi * min(1, .25 + t * .75)) ** .6
                    uit = r * (rr + .02 + .34 * t ** 3)
                    zz = top + r * .12 + r * hh * (t if t < .9 else .9 - (t - .9) * 1.6)
                    for e in (-1, 0, 1):
                        u = uit + (r * .05 if e == 0 else 0)
                        v.append((x + c * u - s * b * e, y + s * u + c * b * e, zz))
                for k in range(6):
                    for e in (0, 1):
                        q = k * 3 + e
                        f.append((q, q + 1, q + 4, q + 3))
                o = mesh('blad', v, f, m, glad=True)
                o.modifiers.new('s', 'SOLIDIFY').thickness = r * .05
        blok(x, y - r * 1.3, top + r * 1.6, r * 2.6, r * 2.6, r * .4, m)


def lijst(b, y, z, trappen, m, x=0):
    """Stapel lijstjes: [(hoogte, uitsteek)]"""
    for h, u in trappen:
        blok(x, y - u, z, b + 2 * u, .5 + u, h, m, rand=min(.012, h * .2))
        z += h
    return z


def tandlijst(b, y, z, m, s=.07):
    n = int(b / (s * 1.75))
    for i in range(n):
        blok(-b / 2 + (i + .5) * b / n, y, z, s, .12, s * 1.15, m, rand=.004)


def fronton(b, y, z, h, m, veld, u=.16):
    t = .13
    prisma([(-b / 2, z), (b / 2, z), (0, z + h)], y + .12, .3, veld, rand=0)
    L = math.hypot(b / 2 + u, h)
    for k in (-1, 1):
        for dik, uit, off in ((t * .55, u * .55, 0), (t * .6, u, t * .55)):
            nx, nz = k * h / L, (b / 2 + u) / L
            p = [(k * (b / 2 + u), z), (0, z + h)]
            q = [(p[0][0] + nx * off, p[0][1] + nz * off), (0, p[1][1] + off / nz)]
            r_ = [(p[0][0] + nx * (off + dik), p[0][1] + nz * (off + dik)), (0, p[1][1] + (off + dik) / nz)]
            prisma([q[0], q[1], r_[1], r_[0]], y - uit, .5 + uit, m, rand=.006)


def boog(r, dik, y, d, z, n, m, m2=None, kier=.012, sluitsteen=0):
    for i in range(n):
        a, b = math.pi * i / n + kier / r / 2, math.pi * (i + 1) / n - kier / r / 2
        mid = n % 2 and i == n // 2
        rr = r + dik * (1 + (sluitsteen if mid else 0))
        p = [(math.cos(a) * r, z + math.sin(a) * r), (math.cos(a) * rr, z + math.sin(a) * rr), (math.cos(b) * rr, z + math.sin(b) * rr), (math.cos(b) * r, z + math.sin(b) * r)]
        prisma(p, y - (.05 if mid and sluitsteen else 0), d, m2 if m2 and i % 2 else m, rand=.005)


def muur(b, h, gat_b, gat_h, z0, m, y=0, boogr=0, d=.5):
    """Muur met een opening. boogr: straal van een halfronde bovenkant"""
    p = [(-b / 2, 0), (-b / 2, h), (b / 2, h), (b / 2, 0), (gat_b / 2, 0)]
    if boogr:
        p += [(math.cos(a) * boogr, z0 + gat_h + math.sin(a) * boogr) for a in [math.pi * i / 40 for i in range(41)]]
    else:
        p += [(gat_b / 2, z0 + gat_h), (-gat_b / 2, z0 + gat_h)]
    p += [(-gat_b / 2, 0)]
    return prisma(p, y, d, m, rand=0)


def gat(b, h, z, y=.35):
    """Hier komt later de deur. Dit vlak wordt doorzichtig."""
    m = bpy.data.materials.new('gat')
    m.use_nodes = True
    t = m.node_tree
    t.nodes.clear()
    o = t.nodes.new('ShaderNodeOutputMaterial')
    t.links.new(t.nodes.new('ShaderNodeHoldout').outputs[0], o.inputs[0])
    mesh('gat', [(-b / 2, y, z), (b / 2, y, z), (b / 2, y, z + h), (-b / 2, y, z + h)], [(0, 1, 2, 3)], m)


def straat(trap_b, treden, m, diep=.28):
    blok(0, -6, -.3, 12, 6.5, .3, plavei(), rand=0)
    hh = .14
    for i in range(treden):
        blok(0, -.35 - diep * (treden - i), i * hh, trap_b + (treden - i - 1) * .16, 3, hh, m, rand=.015)
    return treden * hh


def laad_poort(schaal=1):
    bpy.ops.import_scene.fbx(filepath=str(BRON / 'TicketGate.fbx'))
    for m in bpy.data.materials:
        if not m.name.startswith('TicketGate') and m.name != 'Flame':
            continue
        m.use_nodes = True
        t = m.node_tree
        t.nodes.clear()
        b = t.nodes.new('ShaderNodeBsdfPrincipled')
        o = t.nodes.new('ShaderNodeOutputMaterial')
        t.links.new(b.outputs[0], o.inputs[0])
        if m.name == 'Flame':
            b.inputs['Base Color'].default_value = (1, .45, .1, 1)
            b.inputs['Emission Color'].default_value = (1, .42, .1, 1)
            b.inputs['Emission Strength'].default_value = 5
            continue
        i = t.nodes.new('ShaderNodeTexImage')
        i.image = bpy.data.images.load(str(BRON / 'TicketGateAtlas.png'), check_existing=True)
        t.links.new(i.outputs[0], b.inputs['Base Color'])
        j = t.nodes.new('ShaderNodeTexImage')
        j.image = bpy.data.images.load(str(BRON / 'TicketGateMetallic.png'), check_existing=True)
        j.image.colorspace_settings.name = 'Non-Color'
        t.links.new(j.outputs[0], b.inputs['Metallic'])
        b.inputs['Roughness'].default_value = .45
    wortels = [o for o in bpy.context.scene.objects if not o.parent and o.type in ('MESH', 'EMPTY')]
    for o in wortels:
        o.matrix_world = __import__('mathutils').Matrix.Scale(schaal, 4) @ o.matrix_world
    bpy.context.view_layer.update()
    return bpy.data.objects


def opschrift(tekst, y, z, h, m, diep=.0006, ruimte=1.08):
    c = bpy.data.curves.new('t', 'FONT')
    c.body = tekst
    c.font = bpy.data.fonts.load(FONT)
    c.size = h / .7
    c.align_x = 'CENTER'
    c.extrude = diep
    c.space_character = ruimte
    o = bpy.data.objects.new('Naam', c)
    o.rotation_euler = (math.pi / 2, 0, 0)
    o.location = (0, y, z)
    bpy.context.collection.objects.link(o)
    o.data.materials.append(m)
    return o


def inleg(tekst, y, z, h):
    """Ingelegde letters, donkerrood zoals de Romeinen hun opschriften inkleurden"""
    return opschrift(tekst, y, z, h, mat('inkt', '#5e160e', .6, .25, 9, .05, vuil=.3), diep=.006, ruimte=1.12)


# --- onderdelen -------------------------------------------------------------
B, H, PX = 4, 6, 1100
GATEN = {}


def gevel_artrium():
    leeg()
    zon()
    s = 19.5
    O = laad_poort(s)
    for n in ('Door_Left', 'Door_Right', 'PortalInterior'):
        bpy.data.objects.remove(O[n], do_unlink=True)
    for o in bpy.context.scene.objects:
        if not o.parent and o.type in ('MESH', 'EMPTY'):
            o.location.z += .02
    muur(B + 2, 8, .062 * s, .12 * s, .025 * s + .02, pleister('rood', '#8c2a1b'), y=.25)
    blok(-1.85, .2, 0, .9, .1, .95, pleister('zwart', '#2a1d19'), rand=0)
    blok(1.85, .2, 0, .9, .1, .95, pleister('zwart', '#2a1d19'), rand=0)
    for x in (-1.85, 1.85):
        blok(x, .19, .95, .9, .1, .035, goud(), rand=0)
    blok(0, -6, -.3, 12, 6.5, .32, plavei(), rand=0)
    gat(.0605 * s, .1205 * s, .025 * s + .02, y=.02)
    camera(B, H, PX)
    render('gevel-artrium')


def gevel_tismrover():
    leeg()
    zon()
    bs, tr = baksteen(), travertijn()
    z0 = straat(2.5, 3, tr)
    r, dh = .74, 2.45
    muur(B + 2, 8, 2 * r, dh, z0, bs, boogr=r)
    boog(r, .3, -.05, .5, z0 + dh, 27, bs, mat('baksteen2', '#8a3f28', .9, .3, 9, .3), kier=.01)
    for k in (-1, 1):
        blok(k * (r + .16), -.07, z0 + dh - .12, .36, .5, .12, tr)
        zuil(k * 1.38, -.16, z0, .17, 3.62, tr, orde='blad')
    z = lijst(3.3, -.28, z0 + 3.62, [(.12, .0), (.1, .04)], tr)
    blok(0, -.26, z, 3.3, .5, .42, tr, rand=.005)
    inleg('TISMROVER', -.262, z + .11, .2)
    z = lijst(3.3, -.28, z + .42, [(.06, .03), (.08, .1), (.07, .15)], tr)
    fronton(3.3, -.28, z, .78, tr, bs)
    # bronzen waaier boven de deur
    br = brons()
    blok(0, .12, z0 + dh - .04, 2 * r, .1, .09, br)
    for i in range(1, 8):
        a = math.pi * i / 8
        prisma([(math.cos(a) * .16 - math.sin(a) * .018, z0 + dh + math.sin(a) * .16 + math.cos(a) * .018), (math.cos(a) * r - math.sin(a) * .018, z0 + dh + math.sin(a) * r + math.cos(a) * .018), (math.cos(a) * r + math.sin(a) * .018, z0 + dh + math.sin(a) * r - math.cos(a) * .018), (math.cos(a) * .16 + math.sin(a) * .018, z0 + dh + math.sin(a) * .16 - math.cos(a) * .018)], .14, .05, br, rand=.004)
    boog(.14, .05, .12, .08, z0 + dh, 16, br, kier=0)
    boog(.44, .035, .13, .06, z0 + dh, 30, br, kier=0)
    blok(0, .3, z0 + dh, 2 * r, .05, r, mat('donker', '#150d0a', .9, 0, 1, 0, vuil=0), rand=0)
    gat(2 * r, dh - .04, z0)
    GATEN['tismrover'] = (2 * r, dh - .04, z0)
    camera(B, H, PX)
    render('gevel-tismrover')


def gevel_feest():
    leeg()
    zon()
    ok, rd, tr = pleister('oker', '#cf9a45'), pleister('rood', '#8c2a1b'), travertijn()
    z0 = straat(2.1, 2, tr)
    gb, gh = 1.5, 2.75
    muur(B + 2, 8, gb, gh, z0, ok)
    for k in (-1, 1):
        blok(k * 1.5, -.03, 0, 1.2, .1, 1.15, rd, rand=0)
        blok(k * 1.5, -.045, 1.15, 1.2, .1, .05, mat('wit', '#eadfca', .8, .2, 4, .05), rand=0)
        # geschilderd paneel met een fijne lijn
        for d, kl in ((0, rd), (.05, ok), (.065, rd)):
            blok(k * 1.46, -.012 - d * .02, 1.5 + d, .62 - 2 * d, .05, 1.75 - 2 * d, kl, rand=0)
        blok(k * (gb / 2 + .11), -.12, z0, .22, .4, gh, tr)
    z = z0 + gh
    blok(0, -.16, z, gb + .62, .5, .44, tr, rand=.02)
    inleg('FEEST OP TAFEL', -.162, z + .145, .145)
    z = lijst(gb + .62, -.16, z + .44, [(.05, .03), (.07, .09)], tr)
    # slinger van bladeren en vruchten
    import random
    random.seed(4)
    gr = [mat('groen1', '#4a5c2c', .7, .3, 9, .2), mat('groen2', '#6b7a38', .7, .3, 9, .2)]
    vr = [mat('vrucht1', '#b23420', .45, .2, 9, 0), mat('vrucht2', '#d9a233', .45, .2, 9, 0), mat('vrucht3', '#5a2238', .45, .2, 9, 0)]
    for deel in (-1, 0, 1):
        cx = deel * 1.28
        for i in range(120):
            t = random.uniform(-1, 1)
            x, zz = cx + t * .6, 4.95 - .42 * (1 - t * t) + random.gauss(0, .045)
            a, l = random.uniform(0, 6.28), random.uniform(.07, .12)
            y = -.1 - random.uniform(0, .07)
            c, q = math.cos(a), math.sin(a)
            mesh('blad', [(x - c * l, y, zz - q * l), (x - q * l * .35, y - .02, zz + c * l * .35), (x + c * l, y - .035, zz + q * l), (x + q * l * .35, y - .02, zz - c * l * .35)], [(0, 1, 2, 3)], random.choice(gr))
        for i in range(16):
            t = random.uniform(-.8, .8)
            bpy.ops.mesh.primitive_uv_sphere_add(radius=random.uniform(.035, .06), location=(cx + t * .6, -.19, 4.95 - .42 * (1 - t * t) + random.gauss(0, .03)), segments=20, ring_count=12)
            bpy.context.object.data.materials.append(random.choice(vr))
            bpy.ops.object.shade_smooth()
    for x in (-1.92, -.64, .64, 1.92):
        draai(x, -.1, [(.06, 4.9), (.075, 4.95), (.06, 5.0), (.0, 5.01)], goud(), n=20)
    # luifel met dakpannen
    pn = pannen()
    blok(0, -.5, 5.3, B + 2, .8, .1, hout('balk', '#5a3a24'), rand=.01)
    for i in range(26):
        x = -2.6 + i * .208
        v, f = [], []
        for j, (yy, zz) in enumerate(((-.62, 5.42), (.3, 6.3))):
            for q in range(9):
                a = math.pi * q / 8
                v.append((x + math.cos(a) * .075, yy, zz + math.sin(a) * .075))
        f = [(q, q + 1, q + 10, q + 9) for q in range(8)]
        mesh('pan', v, f, pn, glad=True).modifiers.new('s', 'SOLIDIFY').thickness = .02
    mesh('dak', [(-3, -.6, 5.4), (3, -.6, 5.4), (3, .3, 6.28), (-3, .3, 6.28)], [(0, 1, 2, 3)], pn)
    gat(gb, gh, z0)
    GATEN['feest-op-tafel'] = (gb, gh, z0)
    camera(B, H, PX)
    render('gevel-feest')


def gevel_kvv():
    leeg()
    zon()
    bl, tr = blokken(), travertijn()
    z0 = straat(2.2, 2, tr)
    r, dh = .8, 2.3
    muur(B + 2, 8, 2 * r, dh, z0, bl, boogr=r)
    boog(r, .36, -.06, .5, z0 + dh, 13, tr, kier=.014, sluitsteen=.28)
    for k in (-1, 1):
        blok(k * (r + .19), -.1, z0 + dh - .16, .44, .5, .16, tr)
        zuil(k * 1.62, -.1, z0 - .05, .23, 4.15, tr)
    z = lijst(B + 2, -.22, z0 + 4.1, [(.14, 0), (.12, .04)], tr)
    blok(0, -.2, z, B + 2, .5, .42, tr, rand=.005)
    inleg('KVV RAUW', -.202, z + .1, .22)
    z = lijst(B + 2, -.22, z + .42, [(.06, .04), (.09, .12), (.07, .18)], tr)
    for i in range(5):
        blok(-2 + i, -.05, z + .16, .34, .5, .6, tr, rand=.01)
    lu = hout('luik', '#4a2f1e')
    blok(0, .22, z0 + dh - .03, 2 * r, .1, .1, lu)
    for i in range(9):
        x = -r + .09 + i * (2 * r - .18) / 8
        blok(x, .24, z0 + dh, .1, .05, max(.02, math.sqrt(max(0, r * r - x * x)) - .01), lu, rand=.006)
    blok(0, .34, z0 + dh, 2 * r, .05, r, mat('donker', '#150d0a', .9, 0, 1, 0, vuil=0), rand=0)
    gat(2 * r, dh - .03, z0)
    GATEN['kvv-rauw'] = (2 * r, dh - .03, z0)
    camera(B, H, PX)
    render('gevel-kvv')


def deurblad(naam, b, h, m, panelen, beslag, spijkers=True):
    """Het linkerblad. Rechts wordt op de site gespiegeld."""
    leeg()
    MAT.clear()
    m, beslag = m(), beslag()
    zon(4, (50, -12, -30))
    blok(0, 0, 0, b, .1, h, m, rand=.012)
    st = b * .16
    n = len(panelen)
    z = st
    tot = h - st * (n + 1)
    som = sum(panelen)
    for p in panelen:
        ph = tot * p / som
        pb = b - 2 * st
        for dx, dz, bb, hh in ((-pb / 2 - .02, 0, .04, ph + .08), (pb / 2 + .02, 0, .04, ph + .08), (0, -ph / 2 - .02, pb + .08, .04), (0, ph / 2 + .02, pb + .08, .04)):
            blok(dx, -.035, z + ph / 2 + dz - hh / 2, bb, .05, hh, m, rand=.012)
        blok(0, -.025, z + .07, pb - .14, .05, ph - .14, m, rand=.03)
        z += ph + st
    if spijkers:
        zz = st / 2
        for p in [*panelen, 0]:
            for i in range(4):
                bpy.ops.mesh.primitive_uv_sphere_add(radius=.026, location=(-b / 2 + st / 2 + i * (b - st) / 3, -.01, zz), segments=16, ring_count=8)
                bpy.context.object.data.materials.append(beslag)
                bpy.ops.object.shade_smooth()
            zz += tot * p / som + st
    # klopring
    bpy.ops.mesh.primitive_torus_add(major_radius=.075, minor_radius=.014, location=(b / 2 - st * .9 - .05, -.06, h * .47), rotation=(math.pi / 2, 0, 0))
    bpy.context.object.data.materials.append(beslag)
    bpy.ops.object.shade_smooth()
    bpy.ops.mesh.primitive_uv_sphere_add(radius=.035, location=(b / 2 - st * .9 - .05, -.05, h * .47 + .075))
    bpy.context.object.data.materials.append(beslag)
    bpy.ops.object.shade_smooth()
    camera(b, h, 420)
    render(f'deur-{naam}')


def deuren():
    s = 19.5
    deurblad('artrium', .03025 * s, .1205 * s, lambda: mat('lak', '#6f1a12', .42, .25, 3, .12, vuil=.7), (3, 2, 1), goud)
    deurblad('tismrover', .74, 2.41, brons, (2, 2, 2), goud)
    deurblad('feest', .75, 2.75, lambda: hout('cipres', '#8a5a2f'), (4, 1.6), brons)
    deurblad('kvv', .8, 2.27, lambda: hout('eik', '#4f3421'), (1, 1, 1, 1), lambda: mat('ijzer', '#2c2a29', .5, .3, 8, .2, metaal=.8))


def embleem():
    """Mijn poort schuin van voren, als bronbeeld voor het mozaïek"""
    s = leeg()
    zon(4.5, (50, -10, -45))
    O = laad_poort(10)
    for n, a in (('Door_Left', -75), ('Door_Right', 75)):
        o = O[n]
        o.rotation_mode = 'XYZ'
        from mathutils import Matrix
        p = o.matrix_world.translation.copy()
        o.matrix_world = Matrix.Translation(p) @ Matrix.Rotation(math.radians(a), 4, 'Z') @ Matrix.Translation(-p) @ o.matrix_world
    g = bpy.data.materials.new('licht')
    g.use_nodes = True
    g.node_tree.nodes['Principled BSDF'].inputs['Emission Color'].default_value = (1, .62, .2, 1)
    g.node_tree.nodes['Principled BSDF'].inputs['Emission Strength'].default_value = 2.2
    O['PortalInterior'].data.materials.clear()
    O['PortalInterior'].data.materials.append(g)
    c = bpy.data.cameras.new('c')
    c.lens = 60
    o = bpy.data.objects.new('c', c)
    o.location = (-2.6, -5.6, 2.1)
    o.rotation_euler = (Vector((0, 0, 1.34)) - o.location).to_track_quat('-Z', 'Y').to_euler()
    bpy.context.collection.objects.link(o)
    s.camera = o
    s.render.resolution_x, s.render.resolution_y = 800, 900
    render('embleem')


def bal():
    s = leeg()
    zon(5, (45, -20, -35))
    import bmesh
    from mathutils.geometry import convex_hull_2d  # noqa: F401
    bm = bmesh.new()
    bmesh.ops.create_icosphere(bm, subdivisions=1, radius=1)
    top = [v.co.normalized() for v in bm.verts]
    bm.free()
    me = bpy.data.meshes.new('bal')
    bm = bmesh.new()
    bmesh.ops.create_icosphere(bm, subdivisions=7, radius=1)
    bm.to_mesh(me)
    o = bpy.data.objects.new('bal', me)
    bpy.context.collection.objects.link(o)
    wit, zw, naad = mat('leerwit', '#efe6d6', .5, .1, 4, .05), mat('leerzwart', '#1d1613', .5, .1, 4, .05), mat('naad', '#5b4637', .8, 0, 1, 0)
    for m in (wit, zw, naad):
        me.materials.append(m)
    # vijfhoeken rond de 12 hoeken, zeshoeken rond de 20 vlakken
    vlak = []
    for i in range(12):
        for j in range(i):
            for k in range(j):
                if top[i].dot(top[j]) > .4 and top[j].dot(top[k]) > .4 and top[i].dot(top[k]) > .4:
                    vlak.append((top[i] + top[j] + top[k]).normalized())
    wijk = 1.0135
    for p in me.polygons:
        c = p.center.normalized()
        v = sorted([c.dot(t) * wijk for t in top] + [c.dot(t) for t in vlak], reverse=True)
        zwart = max(c.dot(t) for t in top) * wijk >= v[0]
        p.material_index = 2 if v[0] - v[1] < .011 else (1 if zwart else 0)
        p.use_smooth = True
    o.rotation_euler = (.5, .35, .2)
    c = bpy.data.cameras.new('c')
    c.type = 'ORTHO'
    c.ortho_scale = 2.1
    k = bpy.data.objects.new('c', c)
    k.location = (0, -6, 0)
    k.rotation_euler = (math.pi / 2, 0, 0)
    bpy.context.collection.objects.link(k)
    s.camera = k
    s.render.resolution_x = s.render.resolution_y = 700
    render('bal')


def mijlpaal():
    leeg()
    zon()
    tr = travertijn()
    blok(0, -.36, 0, .78, .72, .3, tr, rand=.03)
    draai(0, 0, [(.33, .3), (.31, .34), (.3, 1.2), (.295, 1.86), (.27, 1.94), (.2, 1.98), (0, 2.0)], tr, n=72)
    camera(1, 2.1, 500)
    render('mijlpaal')


def poort():
    """Mijn tempelpoort voor de startpagina: eigen naam op het fries, scharnieren in de deuren"""
    leeg()
    O = laad_poort(1)
    for n in ('PortalInterior', 'Inscription', 'Flame_Left', 'Flame_Right', 'FlameAnchor_Left', 'FlameAnchor_Right', 'PortalAnchor'):
        bpy.data.objects.remove(O[n], do_unlink=True)
    # De tempel heeft ook een achterdeur. Die moet open zijn om naar binnen te kijken.
    import bmesh
    m = O['CellaWall']
    b = bmesh.new()
    b.from_mesh(m.data)
    weg = [v for v in b.verts if (m.matrix_world @ v.co).y > .03 and abs((m.matrix_world @ v.co).x) < .05 and (m.matrix_world @ v.co).z < .165]
    bmesh.ops.delete(b, geom=weg, context='VERTS')
    b.to_mesh(m.data)
    b.free()
    plaat = bpy.data.materials.new('Plaat')
    plaat.use_nodes = True
    plaat.node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value = rgb('#4d0d09')
    plaat.node_tree.nodes['Principled BSDF'].inputs['Roughness'].default_value = .6
    g = bpy.data.materials.new('Goud')
    g.use_nodes = True
    g.node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value = rgb('#f0c872')
    g.node_tree.nodes['Principled BSDF'].inputs['Metallic'].default_value = .25
    g.node_tree.nodes['Principled BSDF'].inputs['Roughness'].default_value = .35
    blok(0, -.0243, .1995, .088, .002, .0112, plaat, rand=0).name = 'Fries_Naam'
    t = opschrift('KYAN COLLIER', -.0246, .2018, .0072, g)
    # Mijn monogram op het medaillon, een klein donker scherm in de lauwerkrans
    wit = bpy.data.materials.new('Marmer')
    wit.use_nodes = True
    wit.node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value = rgb('#efe6d6')
    wit.node_tree.nodes['Principled BSDF'].inputs['Roughness'].default_value = .5
    br = bpy.data.materials.new('Bruin')
    br.use_nodes = True
    br.node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value = rgb('#2b1b14')
    schijf = draai(0, 0, [(.0053, 0), (.0053, .0012), (.005, .0015)], br, n=64)
    schijf.name = 'Medaillon'
    schijf.matrix_world = __import__('mathutils').Matrix.Translation((0, -.0252, .2276)) @ __import__('mathutils').Matrix.Rotation(math.pi / 2, 4, 'X')
    # Dezelfde K in een C als in public/logo.svg
    f = .0044 / 218
    boog_c = lambda r, van, tot: [(r * f * math.cos(math.radians(a)), .2276 + r * f * math.sin(math.radians(a))) for a in range(van, tot, 5 if tot > van else -5)]
    letter = lambda p: [((x - 256) * f, .2276 + (256 - z) * f) for x, z in p]
    prisma(boog_c(218, 40, 321) + boog_c(172, 320, 39), -.0275, .001, wit, rand=0).name = 'Monogram_C'
    prisma(letter([(146, 150), (226, 150), (226, 168), (210, 168), (210, 344), (226, 344), (226, 362), (146, 362), (146, 344), (162, 344), (162, 168), (146, 168)]), -.0275, .001, g, rand=0).name = 'Monogram_I'
    prisma(letter([(308, 150), (364, 150), (276, 256), (364, 362), (308, 362), (220, 256)]), -.0275, .001, g, rand=0).name = 'Monogram_K'
    bpy.context.view_layer.update()
    print('MIDDEN', [round(v, 4) for v in O['GoldenEmblem'].matrix_world @ (sum((Vector(c) for c in O['GoldenEmblem'].bound_box), Vector()) / 8)])
    print('NAAM', [round(v, 4) for v in t.dimensions])
    bpy.ops.object.select_all(action='DESELECT')
    t.select_set(True)
    bpy.context.view_layer.objects.active = t
    bpy.ops.object.convert(target='MESH')
    # Draaiing en schaal vastleggen, zodat een deur om haar eigen verticale as draait
    bpy.ops.object.select_all(action='DESELECT')
    for o in bpy.context.scene.objects:
        if o.type == 'MESH':
            o.select_set(True)
            bpy.context.view_layer.objects.active = o
    bpy.ops.object.make_single_user(object=True, obdata=True)
    bpy.ops.object.parent_clear(type='CLEAR_KEEP_TRANSFORM')
    bpy.ops.object.transform_apply(location=False, rotation=True, scale=True)
    # vaste delen samenvoegen, de deuren blijven los
    vast = [o for o in bpy.context.scene.objects if o.type == 'MESH' and not o.name.startswith('Door_') and o.name not in ('Fries_Naam', 'Naam', 'Medaillon', 'Monogram_C', 'Monogram_I', 'Monogram_K')]
    bpy.ops.object.select_all(action='DESELECT')
    for o in vast:
        o.select_set(True)
    bpy.context.view_layer.objects.active = vast[0]
    bpy.ops.object.parent_clear(type='CLEAR_KEEP_TRANSFORM')
    bpy.ops.object.join()
    vast[0].name = 'Tempel'
    for i in bpy.data.images:
        if i.size[0] > 1024 and 'Metallic' in i.name:
            i.scale(1024, 1024)
    bpy.ops.object.select_all(action='SELECT')
    bpy.ops.export_scene.gltf(filepath=str(UIT / 'poort.glb'), export_format='GLB', export_image_format='WEBP', export_image_quality=82, use_selection=True, export_apply=True)
    print('KLAAR poort', [o.name for o in bpy.context.scene.objects])


DEEL = {'poort': poort, 'embleem': embleem, 'bal': bal, 'gevel-artrium': gevel_artrium, 'gevel-tismrover': gevel_tismrover, 'gevel-feest': gevel_feest, 'gevel-kvv': gevel_kvv, 'deuren': deuren, 'mijlpaal': mijlpaal}
for naam, f in DEEL.items():
    if WAT in ('alles', naam):
        MAT.clear()
        f()
print('GATEN', GATEN)
