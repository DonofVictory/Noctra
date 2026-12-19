// Turns the large originals in assets-source/ into small, logo-free web models.
// Run with: npm run models
import { NodeIO } from '@gltf-transform/core'
import { ALL_EXTENSIONS } from '@gltf-transform/extensions'
import {
  cloneDocument, dedup, joinPrimitives, meshopt, palette, prune, simplify, simplifyPrimitive,
  textureCompress, transformPrimitive, weld,
} from '@gltf-transform/functions'
import { MeshoptEncoder, MeshoptDecoder, MeshoptSimplifier } from 'meshoptimizer'
import { mkdir, readdir, stat } from 'node:fs/promises'
import sharp from 'sharp'

await Promise.all([MeshoptEncoder.ready, MeshoptDecoder.ready, MeshoptSimplifier.ready])
const io = new NodeIO()
  .registerExtensions(ALL_EXTENSIONS)
  .registerDependencies({ 'meshopt.encoder': MeshoptEncoder, 'meshopt.decoder': MeshoptDecoder })

const mul = (a, b) => {
  const o = new Array(16).fill(0)
  for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) for (let k = 0; k < 4; k++) o[c * 4 + r] += a[k * 4 + r] * b[c * 4 + k]
  return o
}
const translate = ([x, y, z]) => [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, x, y, z, 1]
const triangles = (doc) => doc.getRoot().listNodes().reduce((n, node) =>
  n + (node.getMesh()?.listPrimitives().reduce((m, p) => m + (p.getIndices() ?? p.getAttribute('POSITION')).getCount() / 3, 0) ?? 0), 0)

/** Merge every mesh in `nodes` into as few meshes as possible, positioned relative to `pivot`. */
function mergeInto(doc, name, nodes, pivot = [0, 0, 0], keep = ['POSITION', 'NORMAL', 'TEXCOORD_0', 'TEXCOORD_1']) {
  const groups = new Map()
  for (const node of nodes) {
    const mesh = node.getMesh()
    if (!mesh) continue
    const matrix = mul(translate(pivot.map((v) => -v)), node.getWorldMatrix())
    for (const source of mesh.listPrimitives()) {
      const prim = source.clone()
      for (const s of prim.listSemantics()) {
        if (!keep.includes(s)) prim.setAttribute(s, null)
        else prim.setAttribute(s, prim.getAttribute(s).clone())
      }
      if (prim.getIndices()) prim.setIndices(prim.getIndices().clone())
      for (const ext of prim.listExtensions()) prim.setExtension(ext.extensionName, null)
      transformPrimitive(prim, matrix)
      const key = prim.getMaterial()?.getName() + prim.listSemantics().sort().join()
      groups.set(key, [...(groups.get(key) ?? []), prim])
    }
  }
  const out = doc.createNode(name).setTranslation(pivot)
  const mesh = doc.createMesh(name)
  for (const prims of groups.values()) mesh.addPrimitive(prims.length > 1 ? joinPrimitives(prims) : prims[0])
  return out.setMesh(mesh)
}
const subtree = (node) => { const all = []; node.traverse((n) => all.push(n)); return all }

async function save(doc, file) {
  await doc.transform(meshopt({ encoder: MeshoptEncoder, level: 'high' }))
  await io.write(file, doc)
  console.log(file.padEnd(38), ((await stat(file)).size / 1e6).toFixed(2) + ' MB', Math.round(triangles(doc)), 'triangles',
    doc.getRoot().listNodes().reduce((n, x) => n + (x.getMesh()?.listPrimitives().length ?? 0), 0), 'draws')
}

// ---------------------------------------------------------------- main car
async function buildHero() {
  const doc = await io.read('assets-source/car-concept/CarConcept.glb')
  const root = doc.getRoot()
  const scene = root.listScenes()[0]
  const find = (name) => root.listNodes().find((n) => n.getName() === name)

  // Remove the Khronos logos: tyre walls and number plate. Replace the petrol dashboard.
  const svg = (w, h, body) => sharp(Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${body}</svg>`)).png().toBuffer()
  const bars = (x, on) => Array.from({ length: 10 }, (_, i) => `<rect x="${x}" y="${52 + i * 14}" width="46" height="9" fill="${i >= 10 - on ? '#fff' : '#333'}"/>`).join('')
  for (const material of root.listMaterials()) {
    const name = material.getName()
    if (name === 'Tireside') material.setBaseColorTexture(null).setNormalTexture(null).setBaseColorFactor([0.012, 0.012, 0.013, 1]).setRoughnessFactor(0.75)
    if (name === 'License') material.getBaseColorTexture().setMimeType('image/png').setImage(await svg(512, 128,
      '<rect width="512" height="128" fill="#08090a"/><text x="256" y="86" fill="#d5d9df" font-family="Arial" font-weight="700" font-size="62" letter-spacing="14" text-anchor="middle">NOCTRA</text>'))
    if (name === 'Dashboard') material.getEmissiveTexture().setMimeType('image/png').setImage(await svg(1024, 256,
      `<rect width="1024" height="256"/><path d="M40 222 172 22Q180 12 192 12H832Q844 12 852 22L984 222Q988 238 972 238H52Q36 238 40 222Z" fill="none" stroke="#fff" stroke-width="5"/>
       ${bars(236, 8)}${bars(740, 3)}<g fill="#fff" font-family="Arial" text-anchor="middle"><text x="259" y="222" font-size="22">charge</text><text x="763" y="222" font-size="22">power</text>
       <text x="512" y="160" font-size="130" font-weight="700">0</text><text x="512" y="212" font-size="26">mph</text></g>`))
    // Real see-through glass draws the whole car twice. Tinted glass looks close and is far cheaper.
    if (name === 'Glass') {
      material.setExtension('KHR_materials_transmission', null).setAlphaMode('BLEND').setBaseColorFactor([0.01, 0.012, 0.015, 0.42]).setRoughnessFactor(0.04).setDoubleSided(false)
    }
    // Several small parts borrowed colours from the logo picture. Give them plain colours instead.
    if (['Hardware', 'Mirror', 'Brake', 'Rim1', 'Rim2', ''].includes(name)) material.setBaseColorTexture(null).setEmissiveTexture(null).setEmissiveFactor([0, 0, 0])
    if (name === 'Rim2') material.setBaseColorFactor([0.3, 0.31, 0.33, 1]).setRoughnessFactor(0.22)
    if (name === '') material.setName('Black')
  }

  const pivots = {}
  for (const n of ['BodyDoorLColor1', 'BodyDoorRColor1', 'BodyHood', 'WheelFrontL', 'WheelFrontR', 'WheelRearL', 'WheelRearR']) pivots[n] = find(n).getWorldTranslation()
  // The front wheels are modelled turned. Straighten them so they can roll.
  for (const n of ['WheelFrontL', 'WheelFrontR']) { console.log(n, 'rotation', find(n).getRotation().map((v) => +v.toFixed(3))); find(n).setRotation([0, 0, 0, 1]) }

  const under = find('BodyUnderside')
  const drop = new Set(['Engine'])
  const separate = new Set(Object.keys(pivots))
  const chassis = [under, find('Axles')]
  const interior = [], shell = []
  for (const child of under.listChildren()) {
    const n = child.getName()
    if (drop.has(n) || separate.has(n) || n === 'Axles') continue
    ;(n.startsWith('Interior') ? interior : shell).push(...subtree(child))
  }
  const parts = [
    mergeInto(doc, 'Chassis', chassis), mergeInto(doc, 'Interior', interior), mergeInto(doc, 'Shell', shell),
    mergeInto(doc, 'DoorL', subtree(find('BodyDoorLColor1')), pivots.BodyDoorLColor1),
    mergeInto(doc, 'DoorR', subtree(find('BodyDoorRColor1')), pivots.BodyDoorRColor1),
    mergeInto(doc, 'Hood', subtree(find('BodyHood')), pivots.BodyHood),
    mergeInto(doc, 'WheelFL', subtree(find('WheelFrontL')), pivots.WheelFrontL),
    mergeInto(doc, 'WheelFR', subtree(find('WheelFrontR')), pivots.WheelFrontR),
    mergeInto(doc, 'WheelRL', subtree(find('WheelRearL')), pivots.WheelRearL),
    mergeInto(doc, 'WheelRR', subtree(find('WheelRearR')), pivots.WheelRearR),
  ]
  for (const child of scene.listChildren()) scene.removeChild(child)
  parts.forEach((p) => scene.addChild(p))
  for (const ext of root.listExtensionsUsed()) if (ext.extensionName === 'KHR_materials_variants') ext.dispose()
  for (const ext of root.listExtensionsUsed()) if (ext.extensionName === 'KHR_materials_transmission') ext.dispose()
  root.getAsset().copyright = '"Car Concept" by Eric Chadwick, Darmstadt Graphics Group GmbH, CC BY 4.0. Modified for Noctra: logos removed, dashboard replaced, parts merged and simplified.'
  await doc.transform(prune({ keepAttributes: false, keepSolidTextures: false }), dedup(), weld())

  for (const [file, ratio, error, paintRatio, size, quality] of [
    ['public/models/hero.glb', 0.4, 0.0008, 1, 2048, 72],
    ['public/models/hero-phone.glb', 0.24, 0.002, 0.85, 1024, 68],
  ]) {
    const copy = cloneDocument(doc)
    // Painted panels show every reflection, so they keep (almost) all their detail. Everything else is simplified.
    for (const mesh of copy.getRoot().listMeshes()) for (const prim of mesh.listPrimitives()) {
      const painted = prim.getMaterial()?.getName().startsWith('Paint')
      if (painted && paintRatio === 1) continue
      simplifyPrimitive(prim, { simplifier: MeshoptSimplifier, ratio: painted ? paintRatio : ratio, error: painted ? 0.0001 : error, lockBorder: true })
    }
    await copy.transform(
      textureCompress({ encoder: sharp, targetFormat: 'webp', resize: [size, size], quality }), prune())
    await save(copy, file)
  }
}

// ---------------------------------------------------------------- cars for sale
/** `light` cars drive past on the home page. The others are for the car pages, where people look closely. */
async function buildCar(name, light) {
  const doc = await io.read(`assets-source/vinish-cars/${name}.glb`)
  const root = doc.getRoot()
  const scene = root.listScenes()[0]
  for (const m of root.listMaterials()) {
    // Keep each texture's average colour, so tyres stay black and seats keep their shade.
    const tex = m.getBaseColorTexture()
    if (tex) {
      const { channels } = await sharp(Buffer.from(tex.getImage())).stats()
      const f = m.getBaseColorFactor()
      m.setBaseColorFactor([0, 1, 2].map((i) => f[i] * ((channels[i] ?? channels[0]).mean / 255) ** 2.2).concat(f[3]))
    }
    // Textures are dropped here, which also removes every plate and screen graphic.
    m.setBaseColorTexture(null).setNormalTexture(null).setMetallicRoughnessTexture(null).setOcclusionTexture(null)
    if (m.getName().startsWith('Screens')) m.setEmissiveTexture(null).setEmissiveFactor([0.05, 0.07, 0.09])
    else m.setEmissiveTexture(null)
    if (m.getName() === 'Plate') m.setBaseColorFactor([0.03, 0.03, 0.035, 1])
  }
  // The retro car is electric on this site, so its exhaust goes.
  if (name === "retro-city-car") for (const mesh of root.listMeshes()) for (const p of mesh.listPrimitives()) {
    if (p.getMaterial()?.getName() === 'Exhaust') mesh.removePrimitive(p)
    if (p.getMaterial()?.getName() !== 'Chrome') continue
    // Its two chrome tips are part of the bumper trim: everything low down at the very back.
    const at = p.getAttribute('POSITION'), index = p.getIndices(), keep = []
    for (let i = 0; i < index.getCount(); i += 3) {
      const corners = [0, 1, 2].map((k) => index.getScalar(i + k))
      if (!corners.every((c) => { const [, y, z] = at.getElement(c, []); return y < 0.3 && z < -1.45 })) keep.push(...corners)
    }
    index.setArray(new Uint32Array(keep))
  }
  const all = root.listNodes()
  const wheels = all.filter((n) => /^Wheel_/.test(n.getName()))
  const keep = ['POSITION', 'NORMAL']
  const inWheel = new Set(wheels.flatMap(subtree))
  const parts = [mergeInto(doc, 'Body', all.filter((n) => !inWheel.has(n)), [0, 0, 0], keep),
    ...wheels.map((w) => mergeInto(doc, w.getName().replace('_', ''), subtree(w), w.getWorldTranslation(), keep))]
  for (const child of scene.listChildren()) scene.removeChild(child)
  parts.forEach((p) => scene.addChild(p))
  await doc.transform(prune({ keepAttributes: true }), dedup(), weld(),
    ...(light ? [simplify({ simplifier: MeshoptSimplifier, ratio: 0.35, error: 0.002 })] : []))
  if (!light) for (const mesh of root.listMeshes()) for (const prim of mesh.listPrimitives()) {
    if (prim.getMaterial()?.getName().startsWith('Paint')) continue // reflections show every flaw in the paint
    simplifyPrimitive(prim, { simplifier: MeshoptSimplifier, ratio: 0.45, error: 0.0012, lockBorder: true })
  }
  await doc.transform(palette({ min: 2 }), prune())
  // Palette leaves many materials that are now identical. Merge their meshes.
  await doc.transform(dedup())
  for (const node of root.listNodes()) {
    const mesh = node.getMesh(); if (!mesh) continue
    const groups = new Map()
    for (const p of mesh.listPrimitives()) { const k = p.getMaterial(); groups.set(k, [...(groups.get(k) ?? []), p]) }
    for (const prims of groups.values()) if (prims.length > 1) {
      const byAttr = new Map()
      for (const p of prims) { const k = p.listSemantics().join(); byAttr.set(k, [...(byAttr.get(k) ?? []), p]) }
      for (const same of byAttr.values()) if (same.length > 1) { const j = joinPrimitives(same); same.forEach((p) => mesh.removePrimitive(p)); mesh.addPrimitive(j) }
    }
  }
  root.getAsset().copyright += '. Modified for Noctra: simplified, textures removed.'
  await doc.transform(prune())
  await save(doc, `public/models/${name}${light ? '-light' : ''}.glb`)
  console.log('   materials:', root.listMaterials().map((m) => m.getName()).join(', '))
}

await mkdir('public/models', { recursive: true })
const only = process.argv[2] // `npm run models cars` skips the main car
if (!only) await buildHero()
const one = only !== 'cars' && only // or name one car: `npm run models retro-city-car`
const wanted = (name) => !one || one === name
for (const name of ['electric-fastback', 'luxury-suv', 'rear-engine-sports-coupe', 'retro-city-car'].filter(wanted)) await buildCar(name, true)
for (const name of (await readdir('assets-source/vinish-cars')).map((f) => f.replace('.glb', '')).filter(wanted)) await buildCar(name, false)
