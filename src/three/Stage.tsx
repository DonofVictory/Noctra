import { Suspense, useCallback, useEffect, useRef, useState } from 'react'
import * as THREE from 'three'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { gsap } from 'gsap'
import type { Car } from '../config/cars'
import { stops, type Pose } from '../config/story'
import { I, S, live, opening, wake, whenCalm } from '../lib/storyState'
import { CabinLight } from './Battery'
import { HeroCar } from './HeroCar'
import { DriveCar } from './DriveCars'
import { Garage } from './Garage'
import { Floor, Guard, Studio } from './Studio'

interface Props { phone: boolean; loadCars: boolean; driveCars: Car[]; onGarage: () => void; onReady: () => void; onFail: (why: string) => void }

const lerp = THREE.MathUtils.lerp
const pose: Pose = { az: 0, el: 0, r: 1, x: 0, y: 0, z: 0, sx: 0, sy: 0 }

/** Places the camera from the story state. */
function CameraRig() {
  useFrame(({ camera, size, scene }) => {
    const o = opening(), k = I.cam
    for (const key of Object.keys(pose) as (keyof Pose)[]) pose[key] = lerp(o[key], S.cam[key], k)
    const aspect = size.width / size.height
    const fit = live.tall ? THREE.MathUtils.clamp(0.46 / aspect, 0.7, 1.25) : Math.max(1, 1.55 / aspect)
    const az = THREE.MathUtils.degToRad(pose.az), el = THREE.MathUtils.degToRad(pose.el)
    const r = pose.r * (pose.r < 2 ? 1 : fit)
    camera.position.set(pose.x + Math.sin(az) * Math.cos(el) * r, pose.y + Math.sin(el) * r, pose.z + Math.cos(az) * Math.cos(el) * r)
    camera.lookAt(pose.x, pose.y, pose.z)
    ;(camera as THREE.PerspectiveCamera).setViewOffset(size.width, size.height, -pose.sx * size.width, pose.sy * size.height, size.width, size.height)
    if (scene.fog) { const f = scene.fog as THREE.Fog; f.near = 11 + Math.max(0, r - 11); f.far = f.near + 13 }
    scene.environmentIntensity = lerp(0.12, 1.7, I.studio)
    live.dirty--
  }, -1)
  return null
}

/** Draws only when something moved, and lowers the resolution if the device struggles. */
function Pacer({ onFail, startDpr, measure }: { measure: boolean; onFail: (why: string) => void; startDpr: number }) {
  const { invalidate, setDpr } = useThree()
  useEffect(() => {
    let dpr = startDpr, run = 0, total = 0, bad = 0
    const tick = (_t: number, ms: number) => {
      if (live.paused || live.dirty <= 0) { run = 0; total = 0; return }
      invalidate()
      if (!measure || document.hidden || ms > 400) return
      run++
      if (run > 4) total += ms
      if (run < 44) return
      const average = total / 40
      run = 0; total = 0
      if (average < 19) { bad = 0; return }
      if (dpr > 0.8) { dpr = Math.max(0.75, dpr * 0.8); setDpr(dpr); wake() }
      else if (average > 70 && ++bad >= 3) onFail('too slow')
    }
    gsap.ticker.add(tick)
    return () => gsap.ticker.remove(tick)
  }, [invalidate, setDpr, onFail, startDpr, measure])
  return null
}

/** Prepares the garage before the first visible frame, so the page doesn't freeze. The car prepares itself. */
function WarmUp({ onReady }: { onReady: () => void }) {
  const { gl, scene, camera } = useThree()
  useEffect(() => {
    let on = true
    const lost = (e: Event) => e.preventDefault()
    gl.domElement.addEventListener('webglcontextlost', lost)
    gl.compileAsync(scene, camera).then(() => {
      if (!on) return
      onReady()
    })
    return () => { on = false; gl.domElement.removeEventListener('webglcontextlost', lost) }
  }, [gl, scene, camera, onReady])
  return null
}

export default function Stage({ phone, loadCars, driveCars, onGarage, onReady, onFail }: Props) {
  const [garage, setGarage] = useState(false)
  const [ready, setReady] = useState(false)
  const [loaded, setLoaded] = useState(0)
  const startDpr = Math.min(window.devicePixelRatio, phone ? 1.5 : 1.75)
  const garageDone = useCallback(() => { setGarage(true); wake(8); setTimeout(onGarage, 60) }, [onGarage])
  const done = useCallback(() => { setReady(true); onReady() }, [onReady])
  const next = useCallback(() => setLoaded((n) => n + 1), [])
  const [calm, setCalm] = useState(false)
  useEffect(() => (ready && loadCars ? whenCalm(() => setCalm(true), stops.drive - 4) : undefined), [ready, loadCars])
  const failed = useRef(onFail)
  useEffect(() => { failed.current = onFail }, [onFail])

  return (
    <Guard onFail={onFail}>
      <Canvas
        frameloop={garage ? 'demand' : 'never'} dpr={startDpr} camera={{ fov: 32, near: 0.05, far: 60 }}
        gl={{ antialias: true, powerPreference: 'high-performance', alpha: false }}
        onCreated={({ gl }) => {
          // Checking every shader for errors makes the browser wait. Only useful while developing.
          gl.debug.checkShaderErrors = false
          gl.toneMapping = THREE.ACESFilmicToneMapping
          gl.toneMappingExposure = 1.05
          gl.domElement.addEventListener('webglcontextlost', () => failed.current('graphics context lost'))
        }}
        onPointerMissed={undefined} style={{ pointerEvents: 'none' }}
      >
        <color attach="background" args={['#000000']} />
        <fog attach="fog" args={['#000000', 11, 24]} />
        <CameraRig />
        <Pacer onFail={onFail} startDpr={startDpr} measure={ready} />
        <Studio phone={phone} />
        <Garage />
        <Floor />
        <CabinLight />
        <WarmUp onReady={garageDone} />
        <Suspense fallback={null}>
          <HeroCar url={`${import.meta.env.BASE_URL}models/${phone ? 'hero-phone' : 'hero'}.glb`} onReady={done} />
        </Suspense>
        {calm && driveCars.slice(0, loaded + 1).map((car, i) => (
          <Suspense key={car.slug} fallback={null}><DriveCar car={car} index={i} onLoaded={next} /></Suspense>
        ))}
      </Canvas>
    </Guard>
  )
}
