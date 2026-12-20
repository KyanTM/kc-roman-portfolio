// De startscène: mijn tempelpoort uit Artrium, in een Romeinse straat. De deuren gaan open en je vliegt door een zuilengang naar binnen.
import * as THREE from 'three'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js'
import { milliseconden } from './tijd'

const S = 20 // het model is 16 cm breed, hier wordt het 3,2 meter
const zacht = (a, b, v) => { const t = Math.min(1, Math.max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t) }
const meng = THREE.MathUtils.lerp
const toeval = (n) => { const s = Math.sin(n * 127.1) * 43758.5453; return s - Math.floor(s) }

// De kleuren staan in tokens.css
const kleur = (naam) => getComputedStyle(document.documentElement).getPropertyValue(naam).trim()

// Halve cirkels van steentjes rond de trap, met banen van kleur
function vloer() {
  const [licht, donker, rood, oker] = ['light', 'dark', 'red', 'ochre'].map((n) => kleur(`--scene-stone-${n}`))
  const plekken = []
  const s = 0.17
  for (let r = 1.5, rij = 0; r < 12; r += s, rij++) {
    const n = Math.floor((Math.PI * r) / s)
    for (let i = 0; i < n; i++) {
      const a = (Math.PI * (i + 0.5 + (rij % 2) * 0.25)) / n
      const x = Math.cos(a) * r, z = 0.75 + Math.sin(a) * r * 0.92
      if (Math.abs(x) > 10.5 || z > 10.5) continue
      const golf = Math.sin(a * 36) * 0.5 + 0.5
      let k = licht
      if (rij % 14 === 3 || rij % 14 === 9) k = donker
      else if (rij % 14 > 3 && rij % 14 < 9) k = (rij % 14 - 4) / 4 < golf ? rood : oker
      plekken.push([x, z, -a + Math.PI / 2, k, r])
    }
  }
  const geo = new THREE.BoxGeometry(s * 0.87, 0.05, s * 0.87)
  const net = new THREE.InstancedMesh(geo, new THREE.MeshStandardMaterial({ roughness: 0.62 }), plekken.length)
  const c = new THREE.Color()
  plekken.forEach(([, , , k], i) => net.setColorAt(i, c.set(k).multiplyScalar(0.8 + toeval(i) * 0.35)))
  net.receiveShadow = true
  net.frustumCulled = false
  const o = new THREE.Object3D()
  // golf: 0 tot 1, een rimpel die van de trap naar buiten loopt. muis: de steentjes onder de muis komen los.
  const leg = (golf, muis, kracht) => {
    plekken.forEach(([x, z, a, , r], i) => {
      const bij = muis && kracht > 0.01 ? Math.max(0, 1 - Math.hypot(x - muis.x, z - muis.z) / 1.5) * kracht : 0
      const rimpel = golf < 1 ? Math.exp(-(((r - 0.5 - golf * 13) / 0.9) ** 2)) * (1 - golf * 0.7) : 0
      const d = Math.max(bij, rimpel)
      o.position.set(x, -0.012 + d * d * (0.1 + toeval(i * 5) * 0.34), z)
      o.rotation.set(d * 0.9 * (toeval(i * 11) - 0.5), a, d * 0.9 * (toeval(i * 13) - 0.5))
      o.updateMatrix()
      net.setMatrixAt(i, o.matrix)
    })
    net.instanceMatrix.needsUpdate = true
  }
  return { net, leg }
}

// Achter de poort: een lange zuilengang met een mozaïekpad, Pompejaans rode muren en bogen om onder door te vliegen
export const GANG = { begin: -0.4, einde: -74, stap: 3.2, breed: 2.7 }
function zuilengang(muurTex, logoTex) {
  const groep = new THREE.Group()
  const [licht, donker, rood, oker] = ['light', 'dark', 'red', 'ochre'].map((n) => kleur(`--scene-stone-${n}`))
  const lengte = GANG.begin - GANG.einde, midden = (GANG.begin + GANG.einde) / 2
  const mat = (verf, extra = {}) => new THREE.MeshStandardMaterial({ color: verf, roughness: 0.85, ...extra })

  // De vloer en het pad: elk steentje is een blokje
  const vloer = new THREE.Mesh(new THREE.PlaneGeometry(GANG.breed * 2 + 3, lengte), mat(kleur('--scene-room-floor')))
  vloer.rotation.x = -Math.PI / 2
  vloer.position.set(0, 0.5, midden)
  groep.add(vloer)
  const s = 0.16, kol = 21, begin = -5.2
  const rijen = Math.floor((begin - GANG.einde) / s)
  const pad = new THREE.InstancedMesh(new THREE.BoxGeometry(s * 0.88, 0.04, s * 0.88), mat(licht, { roughness: 0.6 }), kol * rijen)
  const o = new THREE.Object3D(), c = new THREE.Color()
  let n = 0
  for (let r = 0; r < rijen; r++) {
    for (let k = 0; k < kol; k++) {
      const dx = Math.abs(k - (kol - 1) / 2), dz = Math.abs((r % 20) - 9.5)
      let verf = licht
      if (dx > 9) verf = donker
      else if (dx > 8) verf = oker
      else if (dx + dz < 7.5 && dx + dz > 5.5) verf = rood
      else if (dx + dz < 3) verf = oker
      o.position.set((k - (kol - 1) / 2) * s, 0.52, begin - r * s)
      o.rotation.y = (toeval(n) - 0.5) * 0.12
      o.updateMatrix()
      pad.setMatrixAt(n, o.matrix)
      pad.setColorAt(n, c.set(verf).multiplyScalar(0.82 + toeval(n * 7) * 0.3))
      n++
    }
  }
  pad.frustumCulled = false
  groep.add(pad)

  // Zuilen met een voet en een kapiteel, links en rechts
  const plekken = []
  for (let z = GANG.begin - 1.6; z > GANG.einde + 2; z -= GANG.stap) for (const kant of [-1, 1]) plekken.push([kant * GANG.breed, z])
  const marmer = mat(kleur('--scene-wall'), { roughness: 0.5 })
  const delen = [
    [new THREE.CylinderGeometry(0.22, 0.26, 3.5, 20), 2.35],
    [new THREE.BoxGeometry(0.72, 0.22, 0.72), 0.61],
    [new THREE.CylinderGeometry(0.34, 0.24, 0.26, 20), 4.2],
    [new THREE.BoxGeometry(0.78, 0.16, 0.78), 4.4],
  ]
  for (const [geo, y] of delen) {
    const zuil = new THREE.InstancedMesh(geo, marmer, plekken.length)
    plekken.forEach(([x, z], i) => { o.position.set(x, y, z); o.rotation.set(0, 0, 0); o.updateMatrix(); zuil.setMatrixAt(i, o.matrix) })
    zuil.frustumCulled = false
    groep.add(zuil)
  }

  // Een balk over de zuilen en daarachter een beschilderde muur met een okeren band
  muurTex.wrapS = THREE.RepeatWrapping
  const muurBeeld = muurTex.clone()
  muurBeeld.repeat.set(lengte / 8, 1)
  muurBeeld.needsUpdate = true
  for (const kant of [-1, 1]) {
    const balk = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.45, lengte), marmer)
    balk.position.set(kant * GANG.breed, 4.7, midden)
    const wand = new THREE.Mesh(new THREE.PlaneGeometry(lengte, 6), mat(kleur('--scene-room-side'), { map: muurBeeld }))
    wand.rotation.y = -kant * Math.PI / 2
    wand.position.set(kant * (GANG.breed + 1.6), 3.5, midden)
    const band = new THREE.Mesh(new THREE.PlaneGeometry(lengte, 0.35), mat(oker))
    band.rotation.y = -kant * Math.PI / 2
    band.position.set(kant * (GANG.breed + 1.58), 1.6, midden)
    groep.add(balk, wand, band)
  }

  // Bogen over het pad
  const boog = new THREE.TorusGeometry(GANG.breed, 0.24, 12, 40, Math.PI)
  for (let z = GANG.begin - 1.6 - GANG.stap * 2; z > GANG.einde + 6; z -= GANG.stap * 4) {
    const b = new THREE.Mesh(boog, marmer)
    b.position.set(0, 4.9, z)
    groep.add(b)
  }

  // Op het einde: een muur met een boog, en daarachter alleen licht
  const b = GANG.breed * 2 + 3.2, gat = 1.8
  const eind = new THREE.Shape([[-b / 2, 0.5], [b / 2, 0.5], [b / 2, 9], [-b / 2, 9]].map((q) => new THREE.Vector2(...q)))
  const opening = new THREE.Path()
  opening.moveTo(-gat, 0.5)
  opening.lineTo(gat, 0.5)
  opening.lineTo(gat, 3.6)
  opening.absarc(0, 3.6, gat, 0, Math.PI, false)
  opening.lineTo(-gat, 0.5)
  eind.holes.push(opening)
  const eindmuur = new THREE.Mesh(new THREE.ShapeGeometry(eind, 24), mat(kleur('--scene-room-side'), { side: THREE.DoubleSide }))
  eindmuur.position.z = GANG.einde
  const omlijsting = new THREE.Mesh(new THREE.TorusGeometry(gat + 0.12, 0.14, 10, 40, Math.PI), marmer)
  omlijsting.position.set(0, 3.6, GANG.einde + 0.15)
  const gloed = new THREE.PointLight(kleur('--scene-lamp'), 18, 30, 1.4)
  gloed.position.set(0, 3.5, GANG.einde + 4)
  groep.add(eindmuur, omlijsting, gloed)

  // Achter de boog: een atrium zonder dak, met mijn tempellogo als groot mozaïek in een gouden gloed.
  // Het logo en de gloed vallen niet weg in de nevel, zodat je ze al van ver door de gang ziet.
  const diep = 14, achter = GANG.einde - diep, okerMat = mat(oker, { side: THREE.DoubleSide })
  const atrium = new THREE.Group()
  const atriumVloer = new THREE.Mesh(new THREE.PlaneGeometry(b, diep), mat(kleur('--scene-room-floor')))
  atriumVloer.rotation.x = -Math.PI / 2
  atriumVloer.position.set(0, 0.5, GANG.einde - diep / 2)
  const achterwand = new THREE.Mesh(new THREE.PlaneGeometry(b, 9), okerMat)
  achterwand.position.set(0, 4.5, achter)
  atrium.add(atriumVloer, achterwand)
  for (const kant of [-1, 1]) {
    const zij = new THREE.Mesh(new THREE.PlaneGeometry(diep, 9), okerMat)
    zij.rotation.y = kant * Math.PI / 2
    zij.position.set(kant * b / 2, 4.5, GANG.einde - diep / 2)
    atrium.add(zij)
  }
  const lijst = new THREE.Mesh(new THREE.BoxGeometry(5.5, 5.5, 0.2), mat(kleur('--scene-frame'), { roughness: 0.35, metalness: 0.6 }))
  lijst.position.set(0, 4.2, achter + 0.4)
  const logo = new THREE.Mesh(new THREE.PlaneGeometry(5, 5), new THREE.MeshStandardMaterial({ map: logoTex, roughness: 0.6, fog: false, emissive: kleur('--scene-lamp'), emissiveMap: logoTex, emissiveIntensity: 0.35 }))
  logo.position.set(0, 4.2, achter + 0.56)
  // De gloed: een zachte cirkel van licht achter het logo
  const rond = document.createElement('canvas')
  rond.width = rond.height = 128
  const rctx = rond.getContext('2d')
  const verloop = rctx.createRadialGradient(64, 64, 0, 64, 64, 64)
  verloop.addColorStop(0, kleur('--scene-flame'))
  verloop.addColorStop(1, 'transparent')
  rctx.fillStyle = verloop
  rctx.fillRect(0, 0, 128, 128)
  const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(rond), blending: THREE.AdditiveBlending, depthWrite: false, fog: false, opacity: 0.9 }))
  halo.scale.set(13, 13, 1)
  halo.position.set(0, 4.2, achter + 0.2)
  const goud = new THREE.PointLight(kleur('--scene-fire'), 45, 20, 1.3)
  goud.position.set(0, 5.5, achter + 6)
  atrium.add(lijst, logo, halo, goud)
  groep.add(atrium)
  return groep
}

// Sterkte en plaats van het licht per moment van de dag
const LICHT = {
  ochtend: { plek: [-9, 5, 8], zon: 3.1, hemel: 1.4, lamp: 20, vuur: 0 },
  middag: { plek: [-6, 8.5, 9], zon: 3.5, hemel: 1.25, lamp: 20, vuur: 0 },
  avond: { plek: [9, 4.2, 8], zon: 1.5, hemel: 0.55, lamp: 30, vuur: 6 },
}
// Waar de vuurschalen naast de zuilen staan
const VUUR = { x: 1.3, y: 1.03, z: 0.64 }

// Een druppel die naar boven spits toeloopt
function vlamVorm() {
  const geo = new THREE.SphereGeometry(0.07, 12, 10)
  const p = geo.attributes.position
  for (let i = 0; i < p.count; i++) {
    const y = p.getY(i) / 0.07
    const smal = y > 0 ? 1 - y * 0.85 : 1
    p.setXYZ(i, p.getX(i) * smal, y > 0 ? p.getY(i) * 2.2 : p.getY(i), p.getZ(i) * smal)
  }
  return geo
}

export async function maakTempel(canvas, { rustig, uur = 'middag', toon }) {
  const volgduur = milliseconden(canvas, '--time-follow')
  // Een logaritmische dieptebuffer houdt ook ver weg in de gang de lagen uit elkaar, zonder flikkeren
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, stencil: true, logarithmicDepthBuffer: true, powerPreference: 'high-performance' })
  renderer.outputColorSpace = THREE.SRGBColorSpace
  renderer.toneMapping = THREE.NeutralToneMapping
  renderer.toneMappingExposure = 1.3
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = THREE.PCFSoftShadowMap
  renderer.shadowMap.autoUpdate = false
  renderer.autoClear = false

  const laad = new THREE.TextureLoader()
  const textuur = async (pad) => { const t = await laad.loadAsync(pad); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t }
  const [gltf, muurTex, logoTex] = await Promise.all([
    new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).loadAsync('/model/poort.glb'),
    textuur('/beeld/muur.webp'), textuur('/mozaiek/logo.webp'),
  ])

  const scene = new THREE.Scene()
  scene.background = new THREE.Color(kleur('--scene-back'))
  const poort = gltf.scene
  poort.scale.setScalar(S)
  scene.add(poort)
  poort.updateMatrixWorld(true)
  const deuren = []
  poort.traverse((o) => {
    if (o.name.startsWith('Door_')) deuren.push(o)
    if (!o.isMesh) return
    o.castShadow = o.receiveShadow = true
    o.material.side = THREE.FrontSide
    if (o.material.map) o.material.map.anisotropy = 8
  })

  // De muur met een opening waar de poort staat
  const vorm = new THREE.Shape([[-13, -0.02], [13, -0.02], [13, 9], [-13, 9]].map((p) => new THREE.Vector2(...p)))
  vorm.holes.push(new THREE.Path([[-0.9, 0.2], [0.9, 0.2], [0.9, 3.1], [-0.9, 3.1]].map((p) => new THREE.Vector2(...p))))
  const muurGeo = new THREE.ShapeGeometry(vorm)
  const uv = muurGeo.attributes.uv, pos = muurGeo.attributes.position
  for (let i = 0; i < uv.count; i++) uv.setXY(i, (pos.getX(i) + 8) / 16, pos.getY(i) / 8)
  muurTex.wrapS = THREE.MirroredRepeatWrapping
  const muur = new THREE.Mesh(muurGeo, new THREE.MeshStandardMaterial({ map: muurTex, color: kleur('--scene-wall'), roughness: 0.9 }))
  muur.position.z = -0.35
  muur.receiveShadow = true
  scene.add(muur)
  const grond = new THREE.Mesh(new THREE.PlaneGeometry(40, 30), new THREE.MeshStandardMaterial({ color: kleur('--scene-ground'), roughness: 0.95 }))
  grond.rotation.x = -Math.PI / 2
  grond.position.set(0, -0.03, 10)
  grond.receiveShadow = true
  scene.add(grond)
  const steentjes = vloer()
  scene.add(steentjes.net)

  // Binnen: mijn logo op de drempel en daarachter de zuilengang
  const kamer = new THREE.Group()
  const embleem = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 2.6), new THREE.MeshStandardMaterial({ map: logoTex, roughness: 0.6 }))
  embleem.rotation.x = -Math.PI / 2
  embleem.position.set(0, 0.512, -3.4)
  const lamp = new THREE.PointLight(kleur('--scene-lamp'), 20, 14, 1.6)
  lamp.position.set(0, 3.9, -5)
  kamer.add(embleem, lamp, zuilengang(muurTex.clone(), logoTex))
  scene.add(kamer)
  // Verderop in de gang verdwijnt alles in een warme nevel
  scene.fog = new THREE.Fog(kleur('--scene-back'), 24, 60)

  // 's Ochtends staat de zon laag links, 's middags hoog en 's avonds laag rechts. Dan branden de vuurschalen.
  const l = LICHT[uur]
  const zon = new THREE.DirectionalLight(kleur(`--scene-sun-${uur}`), l.zon)
  zon.position.set(...l.plek)
  zon.castShadow = true
  zon.shadow.mapSize.set(2048, 2048)
  Object.assign(zon.shadow.camera, { left: -8, right: 8, top: 8, bottom: -4, near: 1, far: 26 })
  zon.shadow.bias = -0.0004
  zon.shadow.normalBias = 0.015
  scene.add(zon, new THREE.HemisphereLight(kleur(`--scene-sky-${uur}`), kleur(`--scene-bounce-${uur}`), l.hemel))
  lamp.intensity = l.lamp
  const vuren = l.vuur ? [-1, 1].map((kant) => {
    const licht = new THREE.PointLight(kleur('--scene-fire'), l.vuur, 7, 1.8)
    const vlam = new THREE.Mesh(vlamVorm(), new THREE.MeshBasicMaterial({ color: kleur('--scene-flame') }))
    licht.position.set(kant * VUUR.x, VUUR.y + 0.25, VUUR.z + 0.2)
    vlam.position.set(kant * VUUR.x, VUUR.y, VUUR.z)
    scene.add(licht, vlam)
    return { licht, vlam }
  }) : []
  // Het vuur flakkert, behalve bij minder beweging
  const flakker = (t) => vuren.forEach(({ licht, vlam }, i) => {
    const f = 0.82 + 0.1 * Math.sin(t * 7.3 + i * 2) + 0.08 * Math.sin(t * 17.9 + i * 5)
    licht.intensity = l.vuur * f
    vlam.scale.set(f, f * f, f)
  })

  // De lens: hetzelfde model, maar dan als lijntekening. Een ronde stencil bepaalt waar je erdoor kijkt.
  const plan = new THREE.Scene()
  const stencil = { stencilWrite: true, stencilRef: 1, stencilFunc: THREE.EqualStencilFunc }
  const lijnMat = new THREE.LineBasicMaterial({ color: kleur('--scene-line'), transparent: true, opacity: 0.8, ...stencil })
  const dekMat = new THREE.MeshBasicMaterial({ color: kleur('--color-umber'), polygonOffset: true, polygonOffsetFactor: 2, polygonOffsetUnits: 2, ...stencil })
  const planDeuren = []
  let planKlaar = false
  const maakPlan = () => {
    if (planKlaar) return
    planKlaar = true
    const groep = new THREE.Group()
    groep.scale.copy(poort.scale)
    poort.traverse((o) => {
      if (!o.isMesh) return
      const houder = new THREE.Group()
      houder.matrixAutoUpdate = false
      houder.add(new THREE.Mesh(o.geometry, dekMat), new THREE.LineSegments(new THREE.EdgesGeometry(o.geometry, 32), lijnMat))
      houder.userData.bron = o
      groep.add(houder)
      planDeuren.push(houder)
    })
    groep.scale.setScalar(1)
    plan.add(groep)
    const raster = new THREE.GridHelper(40, 80, kleur('--color-bronze'), kleur('--scene-grid'))
    Object.assign(raster.material, stencil)
    raster.position.y = -0.02
    plan.add(raster)
  }
  const lensScene = new THREE.Scene()
  const lensCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1)
  const schijf = new THREE.Mesh(new THREE.CircleGeometry(1, 72), new THREE.MeshBasicMaterial({ color: kleur('--color-umber'), depthTest: false, stencilWrite: true, stencilRef: 1, stencilFunc: THREE.AlwaysStencilFunc, stencilZPass: THREE.ReplaceStencilOp }))
  const rand = new THREE.Mesh(new THREE.RingGeometry(0.985, 1.015, 96), new THREE.MeshBasicMaterial({ color: kleur('--color-bronze-light'), depthTest: false }))
  rand.renderOrder = 2
  lensScene.add(schijf)
  const randScene = new THREE.Scene()
  randScene.add(rand)

  const camera = new THREE.PerspectiveCamera(36, 1, 0.05, 80)
  const st = { p: 0, doel: 0, v: 0, gelegd: rustig ? 1 : 0, lens: 0, lensDoel: 0, vol: 0, volDoel: 0, mx: 0.62, my: 0.45, x: 0.62, y: 0.45, kracht: 0, krachtDoel: 0, smal: false }
  const straal = new THREE.Raycaster()
  const vlak = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0)
  const muis = new THREE.Vector3()
  let W = 1, H = 1, loop = 0, vlamTimer, vorig = 0, weg = false, zichtbaar = true

  const zetCamera = () => {
    const p = st.p
    const nader = zacht(0, 0.62, p), binnen = zacht(0.5, 1, p)
    const ver = st.smal ? 17.2 : 10.8
    const z = meng(meng(ver, 4.2, nader), st.smal ? -0.9 : -3.6, binnen)
    // Bij minder beweging blijft de camera staan waar ze ook op het vaste beeld staat
    const wiebel = 1 - nader, kx = rustig ? 0.62 : st.x, ky = rustig ? 0.45 : st.y
    camera.position.set((st.smal ? 0 : -1.5) * (1 - nader) + (kx - 0.5) * 0.7 * wiebel, meng(2.35, 2.45, nader) - (ky - 0.5) * 0.35 * wiebel, z)
    camera.lookAt(0, meng(st.smal ? 2.5 : 2.62, 2.5, nader), -2 - binnen * 5)
    // Op een breed scherm staat de poort rechts, op een gsm bovenaan. Tijdens het stappen komt ze in het midden.
    const uitX = st.smal ? 0 : -0.19 * (1 - nader), uitY = st.smal ? 0.115 * (1 - nader) : -0.022 * (1 - nader)
    camera.setViewOffset(W, H, uitX * W, uitY * H, W, H)
    // De vlucht door de zuilengang: snel vooruit, even omhoog en licht slingerend
    if (st.v > 0) {
      const v = st.v, boog = Math.sin(v * Math.PI), in_ = zacht(0, 0.18, v)
      const vz = meng(z, GANG.einde - 3, v)
      const zwaai = Math.sin(v * Math.PI * 3) * 0.45 * boog, hoog = 2.45 + boog * 0.8
      camera.position.set(zwaai, hoog, vz)
      camera.lookAt(zwaai * 0.4, meng(2.5, hoog - 0.15, in_), meng(-2 - binnen * 5, vz - 10, in_))
      camera.rotateZ(-Math.cos(v * Math.PI * 3) * 0.05 * boog)
    }
    const fov = (st.smal ? 34 : 36) + Math.sin(st.v * Math.PI) * 16
    if (camera.fov !== fov) { camera.fov = fov; camera.updateProjectionMatrix() }
    const open = zacht(0.16, 0.6, p) * 1.78
    for (const d of deuren) d.rotation.y = d.userData.begin + (d.name.includes('Left') ? open : -open)
  }
  for (const d of deuren) d.userData.begin = d.rotation.y

  const teken = (nu) => {
    loop = 0
    if (weg || !zichtbaar) return
    const dt = nu - vorig > 80 ? 1 / 60 : Math.min(0.05, (nu - vorig) / 1000)
    vorig = nu
    const naar = (a, b, k) => a + (b - a) * (1 - Math.exp(-dt * k))
    const pOud = st.p
    // Eén gedempte beweging voor de tekst, de schaduw en de camera.
    const verschil = st.p - st.doel
    const k = 1000 / volgduur
    const veer = snelheid + k * verschil
    const demping = Math.exp(-k * dt)
    st.p = st.doel + (verschil + veer * dt) * demping
    snelheid = (snelheid - k * veer * dt) * demping
    if (Math.abs(st.p - st.doel) < 0.0001 && Math.abs(snelheid) < 0.005) {
      st.p = st.doel
      snelheid = 0
    }
    if (pOud !== st.p) toon(st.p)
    st.x = naar(st.x, st.mx, 5); st.y = naar(st.y, st.my, 5)
    st.lens = naar(st.lens, st.lensDoel, 8); st.vol = naar(st.vol, st.volDoel, 5)
    st.kracht = naar(st.kracht, st.krachtDoel, 4)
    const legt = st.gelegd < 1
    if (legt) st.gelegd = Math.min(1, st.gelegd + dt / 2.4)
    zetCamera()
    const vuurt = vuren.length && !rustig && st.p < 0.7
    if (vuurt) flakker(nu / 1000)
    camera.updateMatrixWorld()
    straal.setFromCamera({ x: st.x * 2 - 1, y: 1 - st.y * 2 }, camera)
    const raak = straal.ray.intersectPlane(vlak, muis)
    if (st.p < 0.6 && (legt || st.kracht > 0.01 || st.lag)) { steentjes.leg(st.gelegd, raak, st.kracht); st.lag = st.kracht > 0.01 }
    // De zon en de gevel staan stil. Alleen de draaiende deuren veranderen hun schaduw.
    const deurstand = zacht(0.16, 0.6, st.p)
    if (st.schaduw !== deurstand) { renderer.shadowMap.needsUpdate = true; st.schaduw = deurstand }
    renderer.clear()
    renderer.render(scene, camera)
    const r = Math.max(st.lens * (st.smal ? 0.16 : 0.15), st.vol * 1.5) * Math.min(W * (st.smal ? 1.6 : 1), H * 1.6) * (1 - zacht(0.25, 0.5, st.p))
    if (r > 2 && planKlaar) {
      for (const h of planDeuren) { h.userData.bron.updateWorldMatrix(true, false); h.matrix.copy(h.userData.bron.matrixWorld); h.matrixWorldNeedsUpdate = true }
      for (const m of [schijf, rand]) { m.position.set(st.x * 2 - 1, 1 - st.y * 2, 0); m.scale.set((r / W) * 2, (r / H) * 2, 1) }
      renderer.render(lensScene, lensCam)
      renderer.clearDepth()
      renderer.render(plan, camera)
      renderer.render(randScene, lensCam)
    }
    const rest = Math.abs(st.doel - st.p) + Math.abs(st.mx - st.x) + Math.abs(st.my - st.y) + Math.abs(st.lensDoel - st.lens) + Math.abs(st.volDoel - st.vol) + Math.abs(st.krachtDoel - st.kracht)
    if (legt || rest > 0.002 || st.p !== st.doel || snelheid) vraag()
    else if (vuurt) vlamTimer = setTimeout(vraag, 70)
  }
  let snelheid = 0
  const vraag = () => {
    clearTimeout(vlamTimer)
    if (!loop && !weg && zichtbaar) loop = requestAnimationFrame(teken)
  }
  const pas = () => {
    W = canvas.clientWidth || 1; H = canvas.clientHeight || 1
    st.smal = W / H < 0.95
    renderer.setPixelRatio(Math.min(devicePixelRatio, st.smal ? 2 : 1.75))
    renderer.setSize(W, H, false)
    camera.aspect = W / H
    camera.fov = st.smal ? 34 : 36
    camera.updateProjectionMatrix()
    vraag()
  }
  steentjes.leg(st.gelegd, null, 0)
  const maat = new ResizeObserver(pas)
  maat.observe(canvas)
  pas()
  vraag()
  const later = window.requestIdleCallback ?? ((f) => setTimeout(f, 600))
  later(() => { if (!weg) { maakPlan(); vraag() } })

  return {
    scroll: (p, meteen = false) => {
      if (meteen || rustig || !zichtbaar) { snelheid = 0; st.p = p; toon(p) }
      if (st.doel === p && !meteen) return
      st.doel = p
      vraag()
    },
    muis: (x, y, lens) => { st.mx = x; st.my = y; st.lensDoel = lens ? 1 : 0; st.krachtDoel = lens && !rustig ? 1 : 0; vraag() },
    weg: () => { st.lensDoel = 0; st.krachtDoel = 0; vraag() },
    lijnen: (aan) => { maakPlan(); st.volDoel = aan ? 1 : 0; if (rustig) st.vol = st.volDoel; vraag() },
    vlieg: (v) => { st.v = v; vraag() },
    // Tekent het huidige beeld meteen en geeft er een kopie van, om er een mozaïek van te leggen
    kiek: () => {
      zetCamera()
      renderer.clear()
      renderer.render(scene, camera)
      const kopie = document.createElement('canvas')
      kopie.width = canvas.width
      kopie.height = canvas.height
      kopie.getContext('2d').drawImage(canvas, 0, 0)
      return kopie
    },
    zicht: (z) => { zichtbaar = z; if (z) vraag() },
    stop: () => {
      weg = true
      clearTimeout(vlamTimer)
      cancelAnimationFrame(loop)
      maat.disconnect()
      for (const s of [scene, plan, lensScene, randScene]) s.traverse((o) => { o.geometry?.dispose(); for (const m of [o.material].flat()) { m?.map?.dispose(); m?.dispose() } })
      renderer.dispose()
      renderer.forceContextLoss()
    },
  }
}
