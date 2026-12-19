import { useEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { useFrame, useLoader, useThree } from '@react-three/fiber'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import type { Car } from '../config/cars'
import { S, live, wake, whenCalm } from '../lib/storyState'
import { stops } from '../config/story'
import { withMeshopt } from './HeroCar'
import { CarLights, CarShadow } from './CarExtras'

export function DriveCar({ car, index, onLoaded }: { car: Car; index: number; onLoaded: () => void }) {
  const gltf = useLoader(GLTFLoader, `${import.meta.env.BASE_URL}models/${car.file}-light.glb`, withMeshopt)
  const { gl, scene, camera } = useThree()
  const group = useRef<THREE.Group>(null)
  const warm = useRef(0)
  const info = useMemo(() => {
    const box = new THREE.Box3().setFromObject(gltf.scene)
    const wheels = ['WheelFL', 'WheelFR', 'WheelRL', 'WheelRR'].map((n) => gltf.scene.getObjectByName(n)!)
    return { box, wheels, radius: wheels[0].position.y }
  }, [gltf])

  // Prepare this car's materials in the background, then load the next one.
  useEffect(() => {
    let on = true, stop = () => {}
    stop = whenCalm(() => {
      gl.compileAsync(gltf.scene, camera, scene).then(() => {
        if (!on) return
        stop = whenCalm(() => {
          warm.current = 2
          wake()
          stop = whenCalm(onLoaded, stops.drive - 3, 200)
        }, stops.drive - 3)
      })
    }, stops.drive - 3)
    return () => { on = false; stop() }
  }, [gl, gltf, camera, scene, onLoaded])

  useFrame(() => {
    const g = group.current
    if (!g) return
    const z = S.drive[index] ?? -20
    g.position.z = z
    if (warm.current > 0 && live.p < stops.drive - 2) {
      // Draw once where the fog is fully black, so the graphics card is ready before this car is needed.
      warm.current--
      g.visible = true
      g.position.z = -19
      g.traverse((o) => { o.frustumCulled = false })
      if (warm.current === 0) wake()
      return
    }
    g.visible = z > -19.9 && z < 13.9 && live.p > stops.drive - 1
    for (const w of info.wheels) w.rotation.x = z / info.radius
  })
  const { min, max } = info.box
  return (
    <group ref={group} visible={false}>
      <primitive object={gltf.scene} />
      <CarShadow length={max.z - min.z} width={max.x - min.x} />
      <CarLights x={max.x * 0.66} y={max.y * 0.47} z={max.z - 0.2} power={() => 0.8} />
    </group>
  )
}
