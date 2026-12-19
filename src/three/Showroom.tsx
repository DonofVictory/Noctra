import { Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react'
import * as THREE from 'three'
import { Canvas, useFrame, useLoader, useThree } from '@react-three/fiber'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { paints } from '../config/paints'
import { viewer } from '../config/story'
import { paintStore } from '../lib/storyState'
import type { View } from '../lib/view'
import { CarShadow } from './CarExtras'
import { withMeshopt } from './HeroCar'
import { Floor, Guard, Studio } from './Studio'

interface Props { file: string; view: View; making?: boolean; still?: boolean; onReady: () => void; onFail: (why: string) => void }

function Rig({ view, still }: { view: View; still: boolean }) {
  const { invalidate } = useThree()
  useEffect(() => {
    view.wake = () => invalidate()
    invalidate()
    return () => { view.wake = () => {} }
  }, [view, invalidate])
  useFrame(({ camera, scene }, delta) => {
    const dt = Math.min(delta, 0.04)
    if (view.drift) view.to += viewer.drift * dt
    const gap = view.to - view.az, stepGap = view.toStep - view.step
    view.az = still || Math.abs(gap) < 0.05 ? view.to : view.az + gap * (1 - Math.exp(-dt * 8))
    view.step = Math.abs(stepGap) < 0.002 ? view.toStep : view.step + THREE.MathUtils.clamp(stepGap * (1 - Math.exp(-dt * 10)), -dt * 1.3, dt * 1.3)
    const az = THREE.MathUtils.degToRad(view.az), el = THREE.MathUtils.degToRad(viewer.height)
    camera.position.set(Math.sin(az) * Math.cos(el) * viewer.distance, 0.62 + Math.sin(el) * viewer.distance, Math.cos(az) * Math.cos(el) * viewer.distance)
    camera.lookAt(0, 0.62, 0)
    scene.environmentIntensity = 1.9
    if (view.drift || view.az !== view.to || view.step !== view.toStep) invalidate()
  }, -1)
  return null
}

function Prepare({ onReady }: { onReady: () => void }) {
  const { gl, scene, camera } = useThree()
  useEffect(() => {
    let on = true
    gl.compileAsync(scene, camera).then(() => { if (on) onReady() })
    return () => { on = false }
  }, [gl, scene, camera, onReady])
  return null
}

function SaleCar({ url }: { url: string }) {
  const gltf = useLoader(GLTFLoader, url, withMeshopt)
  const { model, size } = useMemo(() => {
    const model = gltf.scene.clone(true)
    const box = new THREE.Box3().setFromObject(model)
    model.position.z = -(box.max.z + box.min.z) / 2
    return { model, size: box.getSize(new THREE.Vector3()) }
  }, [gltf])
  return <><primitive object={model} /><CarShadow length={size.z} width={size.x} /></>
}

/** About page: the same car as lines, as plain clay and finished. Two moving cuts show one or the next. */
function MakingCar({ url, view }: { url: string; view: View }) {
  const gltf = useLoader(GLTFLoader, url, withMeshopt)
  const car = useMemo(() => {
    const planes = (dir: 1 | -1) => [0, 1].map(() => new THREE.Plane(new THREE.Vector3(0, 0, dir), 9))
    const behind = planes(-1), ahead = planes(1)
    const wire = new THREE.MeshBasicMaterial({ color: '#ffa02e', wireframe: true, transparent: true, opacity: 0.05, depthWrite: false, toneMapped: false, clippingPlanes: [behind[0]] })
    const clay = new THREE.MeshStandardMaterial({ color: '#8f959e', roughness: 0.85, metalness: 0, envMapIntensity: 0.55, clippingPlanes: [ahead[0], behind[1]] })
    const dress = (pick: (m: THREE.MeshStandardMaterial) => THREE.Material) => {
      const copy = gltf.scene.clone(true)
      copy.traverse((o) => { const mesh = o as THREE.Mesh; if (mesh.isMesh) { mesh.material = pick(mesh.material as THREE.MeshStandardMaterial); mesh.renderOrder = 2 } })
      return copy
    }
    const colour = paints.find((p) => p.id === paintStore.get())!.paint
    const finished = new Map<string, THREE.Material>()
    const real = dress((m) => {
      let own = finished.get(m.uuid)
      if (!own) {
        own = m.name === 'Paint 1 Carmine'
          ? new THREE.MeshPhysicalMaterial({ color: colour, metalness: 0.72, roughness: 0.34, clearcoat: 1, clearcoatRoughness: 0.03, aoMap: m.aoMap, envMapIntensity: 1.15 })
          : m.clone()
        if (m.name === 'Interior 3 Carmine') (own as THREE.MeshStandardMaterial).color.set('#8a4516')
        own.clippingPlanes = [ahead[1]]
        finished.set(m.uuid, own)
      }
      return own
    })
    return { behind, ahead, wire: dress(() => wire), clay: dress(() => clay), real }
  }, [gltf])
  useFrame(() => {
    for (const i of [0, 1]) {
      const cut = THREE.MathUtils.lerp(2.7, -2.7, THREE.MathUtils.clamp(view.step - i, 0, 1))
      car.behind[i].constant = cut
      car.ahead[i].constant = -cut
    }
    car.wire.visible = view.step < 1
    car.clay.visible = view.step > 0 && view.step < 2
    car.real.visible = view.step > 1
  })
  return <><primitive object={car.wire} /><primitive object={car.clay} /><primitive object={car.real} /><CarShadow length={4.9} width={2.2} /></>
}

export default function Showroom({ file, view, making = false, still = false, onReady, onFail }: Props) {
  const [ready, setReady] = useState(false)
  const done = useCallback(() => { setReady(true); setTimeout(() => { view.wake(); onReady() }, 120) }, [onReady, view])
  const failed = useRef(onFail)
  useEffect(() => { failed.current = onFail }, [onFail])
  const phone = window.innerWidth < 600
  const url = `${import.meta.env.BASE_URL}models/${file}.glb`
  return (
    <Guard onFail={onFail}>
      <Canvas
        frameloop={ready ? 'demand' : 'never'} dpr={Math.min(window.devicePixelRatio, 1.5)} camera={{ fov: viewer.lens, near: 0.1, far: 60 }}
        gl={{ antialias: true, powerPreference: 'high-performance', alpha: false }}
        onCreated={({ gl }) => {
          gl.debug.checkShaderErrors = false
          gl.localClippingEnabled = making
          gl.toneMapping = THREE.ACESFilmicToneMapping
          gl.toneMappingExposure = 1.05
          gl.domElement.addEventListener('webglcontextlost', () => failed.current('graphics context lost'))
        }}
        style={{ pointerEvents: 'none' }}
      >
        <color attach="background" args={['#000000']} />
        <fog attach="fog" args={['#000000', 10, 19]} />
        <Rig view={view} still={still} />
        <Studio phone={phone} />
        <Floor />
        <spotLight position={[0, 6, 1]} angle={0.8} penumbra={1} distance={12} decay={1.6} intensity={60} color="#ffd9a4" />
        <Suspense fallback={null}>
          {making ? <MakingCar url={url} view={view} /> : <SaleCar url={url} />}
          <Prepare onReady={done} />
        </Suspense>
      </Canvas>
    </Guard>
  )
}
