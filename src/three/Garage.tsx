import { useLayoutEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { useFrame } from '@react-three/fiber'
import { I, S } from '../lib/storyState'

const W = 4.4, H = 2.7, SLATS = 15, Z = -3.4
export function Garage() {
  const group = useRef<THREE.Group>(null)
  const door = useRef<THREE.InstancedMesh>(null)
  const inside = useRef<THREE.PointLight>(null)
  const lamp = useRef<THREE.SpotLight>(null)
  const m = useMemo(() => ({
    wall: new THREE.MeshStandardMaterial({ color: '#3a3d42', roughness: 0.9, envMapIntensity: 0 }),
    room: new THREE.MeshStandardMaterial({ color: '#50545b', roughness: 0.85, envMapIntensity: 0, side: THREE.DoubleSide }),
    door: new THREE.MeshStandardMaterial({ color: '#8d939c', roughness: 0.5, metalness: 0.35, envMapIntensity: 0.25 }),
    tube: new THREE.MeshBasicMaterial({ color: '#ffe2b4' }),
    leak: new THREE.MeshBasicMaterial({ color: '#ffc77a' }),
    lamp: new THREE.MeshBasicMaterial({ color: '#ffcf8c' }),
  }), [])
  useLayoutEffect(() => {
    const at = new THREE.Matrix4()
    for (let i = 0; i < SLATS; i++) door.current!.setMatrixAt(i, at.makeTranslation(0, (i + 0.5) * (H / SLATS), 0))
  }, [])
  useFrame(() => {
    const g = group.current
    if (!g) return
    const f = S.garageFade
    g.visible = f > 0.01
    door.current!.position.y = 0.02 + I.door * (H + 0.1)
    inside.current!.intensity = f * (10 + I.door * 34)
    lamp.current!.intensity = f * 95
    m.tube.color.set('#ffe2b4').multiplyScalar(f)
    m.leak.color.set('#ffc77a').multiplyScalar(f * (1 - Math.min(1, Math.max(0, I.door - 0.2) * 3)))
    m.lamp.color.set('#ffcf8c').multiplyScalar(f)
  })
  const side = 9
  useLayoutEffect(() => {
    lamp.current!.target.position.set(0, 0.6, Z - 0.4)
    lamp.current!.target.updateMatrixWorld()
  }, [])
  return (
    <>
      <pointLight ref={inside} position={[0, 2.5, -6.6]} distance={11} decay={1.7} color="#ffd9a4" />
      <spotLight ref={lamp} position={[0, 4.6, Z + 3.4]} angle={0.95} penumbra={1} distance={9} decay={1.8} color="#ffb75e" />
      <group ref={group}>
        {/* Front wall, in three pieces around the opening */}
        <mesh material={m.wall} position={[-(W / 2 + side / 2), 3, Z]}><boxGeometry args={[side, 6, 0.3]} /></mesh>
        <mesh material={m.wall} position={[W / 2 + side / 2, 3, Z]}><boxGeometry args={[side, 6, 0.3]} /></mesh>
        <mesh material={m.wall} position={[0, H + 1.65, Z]}><boxGeometry args={[W, 3.3, 0.3]} /></mesh>
        <instancedMesh ref={door} args={[undefined, m.door, SLATS]} position-z={Z - 0.24}>
          <boxGeometry args={[W + 0.2, H / SLATS - 0.022, 0.06]} />
        </instancedMesh>
        <mesh material={m.leak} position={[0, 0.014, Z - 0.12]}><boxGeometry args={[W, 0.03, 0.09]} /></mesh>
        {/* Room behind the door */}
        <mesh material={m.room} position={[0, 1.6, Z - 7.6]}><planeGeometry args={[8, 3.2]} /></mesh>
        <mesh material={m.room} position={[-4, 1.6, Z - 3.9]} rotation-y={Math.PI / 2}><planeGeometry args={[7.6, 3.2]} /></mesh>
        <mesh material={m.room} position={[4, 1.6, Z - 3.9]} rotation-y={-Math.PI / 2}><planeGeometry args={[7.6, 3.2]} /></mesh>
        <mesh material={m.room} position={[0, 3.2, Z - 3.9]} rotation-x={Math.PI / 2}><planeGeometry args={[8, 7.6]} /></mesh>
        {[-1.3, 1.3].map((x) => <mesh key={x} material={m.tube} position={[x, 3.1, Z - 3.8]}><boxGeometry args={[0.09, 0.05, 5]} /></mesh>)}
        <mesh material={m.lamp} position={[0, H + 0.34, Z + 0.2]}><boxGeometry args={[1.5, 0.05, 0.1]} /></mesh>
      </group>
    </>
  )
}
