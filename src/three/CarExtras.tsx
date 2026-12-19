import { useMemo, useRef } from 'react'
import * as THREE from 'three'
import { useFrame } from '@react-three/fiber'
import { beamTexture, glowTexture, shadowTexture } from './textures'

let shared: { shadow: THREE.Texture; glow: THREE.Texture; beam: THREE.Texture } | undefined
const textures = () => (shared ??= { shadow: shadowTexture(), glow: glowTexture(), beam: beamTexture() })

export function CarShadow({ length, width, fade }: { length: number; width: number; fade?: () => number }) {
  const t = useMemo(textures, [])
  const material = useRef<THREE.MeshBasicMaterial>(null)
  useFrame(() => { if (material.current && fade) material.current.opacity = fade() })
  return (
    <mesh rotation-x={-Math.PI / 2} position-y={0.006} renderOrder={1}>
      <planeGeometry args={[width * 1.35, length * 1.25]} />
      <meshBasicMaterial ref={material} map={t.shadow} transparent depthWrite={false} />
    </mesh>
  )
}

/** Headlight glow and the pools of light on the floor. No real lights, so it costs very little. */
export function CarLights({ x, y, z, power }: { x: number; y: number; z: number; power: () => number }) {
  const t = useMemo(textures, [])
  const group = useRef<THREE.Group>(null)
  const beam = useRef<THREE.MeshBasicMaterial>(null)
  const glow = useMemo(() => new THREE.SpriteMaterial({ map: t.glow, blending: THREE.AdditiveBlending, depthWrite: false, depthTest: false, transparent: true }), [t])
  const v = useMemo(() => ({ a: new THREE.Vector3(), b: new THREE.Vector3() }), [])
  useFrame(({ camera }) => {
    const g = group.current
    if (!g || !beam.current) return
    const on = power()
    g.visible = on > 0.01
    // The glow is strongest when the lamps point at the camera.
    g.getWorldPosition(v.a)
    v.b.subVectors(camera.position, v.a).normalize()
    const facing = Math.max(0, v.b.z)
    glow.opacity = on * facing ** 2.5 * 0.75
    beam.current.opacity = on * 0.5
  })
  return (
    <group ref={group}>
      {[-x, x].map((sx) => <sprite key={sx} position={[sx, y, z + 0.05]} scale={1.15} material={glow} renderOrder={3} />)}
      <mesh rotation-x={-Math.PI / 2} position={[0, 0.012, z + 2.9]} renderOrder={1}>
        <planeGeometry args={[4.6, 6]} />
        <meshBasicMaterial ref={beam} map={t.beam} transparent blending={THREE.AdditiveBlending} depthWrite={false} />
      </mesh>
    </group>
  )
}
