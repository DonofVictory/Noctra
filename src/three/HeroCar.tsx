import { useEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { useFrame, useLoader, useThree } from '@react-three/fiber'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js'
import { gsap } from 'gsap'
import { I, S, live, paintStore, wake } from '../lib/storyState'
import { paints } from '../config/paints'
import { doorAngle, timings } from '../config/story'
import { Battery } from './Battery'
import { CarLights, CarShadow } from './CarExtras'

const WHEEL_RADIUS = 0.38
const PARTS = ['Chassis', 'Interior', 'Shell', 'DoorL', 'DoorR', 'Hood', 'WheelFL', 'WheelFR', 'WheelRL', 'WheelRR'] as const
type Part = (typeof PARTS)[number]

export const withMeshopt = (loader: GLTFLoader) => { loader.setMeshoptDecoder(MeshoptDecoder) }
const colour = (id: string) => new THREE.Color(paints.find((p) => p.id === id)!.paint)

/** Paint that can change colour in a line moving from the nose to the tail. */
function makePaint(source: THREE.MeshStandardMaterial) {
  const uniforms = { uFrom: { value: colour(paintStore.get()) }, uTo: { value: colour(paintStore.get()) }, uSweep: { value: 1 } }
  const material = new THREE.MeshPhysicalMaterial({
    color: '#fff', metalness: 0.72, roughness: 0.34, clearcoat: 1, clearcoatRoughness: 0.03,
    normalMap: source.normalMap, normalScale: new THREE.Vector2(0.035, 0.035), aoMap: source.aoMap, envMapIntensity: 1.15,
  })
  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, uniforms)
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nvarying float vSweepZ;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvSweepZ = (modelMatrix * vec4(position, 1.0)).z;')
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', '#include <common>\nvarying float vSweepZ; uniform vec3 uFrom; uniform vec3 uTo; uniform float uSweep;')
      .replace('#include <color_fragment>', `#include <color_fragment>
        float edge = mix(2.9, -2.4, uSweep);
        diffuseColor.rgb = uSweep >= 1.0 ? uTo : mix(uFrom, uTo, smoothstep(edge - 0.12, edge + 0.12, vSweepZ));`)
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
        if (uSweep < 1.0) totalEmissiveRadiance += vec3(1.0, 0.72, 0.36) * 1.6 * exp(-pow((vSweepZ - edge) * 11.0, 2.0));`)
  }
  return { material, uniforms }
}

export function HeroCar({ url, onReady }: { url: string; onReady: () => void }) {
  const { gl, scene: stage, camera } = useThree()
  const prepared = useRef(false)
  const gltf = useLoader(GLTFLoader, url, withMeshopt)
  const group = useRef<THREE.Group>(null)

  const car = useMemo(() => {
    const scene = gltf.scene.clone(true)
    const part = Object.fromEntries(PARTS.map((n) => [n, scene.getObjectByName(n)!])) as Record<Part, THREE.Object3D>
    const home = Object.fromEntries(PARTS.map((n) => [n, part[n].position.clone()])) as Record<Part, THREE.Vector3>
    let paint: ReturnType<typeof makePaint> | undefined
    let headlight: THREE.MeshStandardMaterial | undefined
    const leather = new THREE.Color('#8a4516')
    scene.traverse((o) => {
      const mesh = o as THREE.Mesh
      if (!mesh.isMesh) return
      const m = mesh.material as THREE.MeshStandardMaterial
      if (m.name === 'Paint 1 Carmine') { paint ??= makePaint(m); mesh.material = paint.material }
      if (m.name === 'Interior 3 Carmine') m.color.copy(leather)
      if (m.name === 'Brake') m.color.set('#c8720f')
      if (m.name === 'Headlight') headlight = m
      if (m.name === 'Glass') { m.envMapIntensity = 1.4; m.depthWrite = false; mesh.renderOrder = 2 }
    })
    return { scene, part, home, paint: paint!, headlight }
  }, [gltf])

  // Prepare the car's materials in the background while the garage is already moving. It stays hidden until then.
  useEffect(() => {
    let on = true
    gl.compileAsync(group.current!, camera, stage).then(() => {
      if (!on) return
      prepared.current = true
      wake(8)
      // Two frames behind the door, so the pictures reach the graphics card before anything fast happens.
      setTimeout(() => on && onReady(), 60)
    })
    return () => { on = false }
  }, [gl, camera, stage, car, onReady])

  // Colour sweep, started by the buttons or by reaching the paint scene.
  useEffect(() => {
    const { uFrom, uTo, uSweep } = car.paint.uniforms
    return paintStore.subscribe(() => {
      gsap.killTweensOf(uSweep)
      uFrom.value.copy(uTo.value)
      uTo.value.copy(colour(paintStore.get()))
      uSweep.value = 0
      gsap.to(uSweep, { value: 1, duration: timings.paintSweep, ease: 'sine.inOut', onUpdate: wake, onComplete: wake })
    })
  }, [car])

  useFrame(() => {
    const g = group.current
    if (!g) return
    const { part, home } = car
    const z = THREE.MathUtils.lerp(-7.2, 0, I.roll) + S.carZ
    g.position.z = z
    g.visible = prepared.current && S.carZ < 13.9
    const put = (n: Part, x = 0, y = 0, dz = 0) => part[n].position.set(home[n].x + x, home[n].y + y, home[n].z + dz)
    put('Shell', 0, S.shell)
    put('Hood', 0, S.shell * 0.72, S.hood)
    put('DoorL', S.doorsOut, S.shell * 0.3)
    put('DoorR', -S.doorsOut, S.shell * 0.3)
    put('Interior', 0, S.interior)
    const angle = THREE.MathUtils.degToRad(doorAngle) * S.doors
    part.DoorL.rotation.y = -angle
    part.DoorR.rotation.y = angle
    const spin = z / WHEEL_RADIUS
    for (const n of ['WheelFL', 'WheelFR', 'WheelRL', 'WheelRR'] as const) {
      put(n, (n.endsWith('L') ? 1 : -1) * S.wheels)
      part[n].rotation.x = spin
    }
    if (car.headlight) car.headlight.emissiveIntensity = 0.02 + I.lights * 5
  })

  return (
    <group ref={group} visible={false}>
      <primitive object={car.scene} />
      <Battery />
      <CarShadow length={5.1} width={2.7} fade={() => 1 - S.shell * 0.25} />
      <CarLights x={0.62} y={0.655} z={2.24} power={() => I.lights * (1 - S.shell * 0.6) * (live.p > 5.4 && live.p < 6.6 ? 0 : 1)} />
    </group>
  )
}
