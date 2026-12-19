import { useLayoutEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { useFrame } from '@react-three/fiber'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { S } from '../lib/storyState'

const COLS = 4, ROWS = 6
/** Our own stylised battery pack and two motors. Not a real engineering design. */
export function Battery() {
  const group = useRef<THREE.Group>(null)
  const cells = useRef<THREE.InstancedMesh>(null)
  const seams = useRef<THREE.InstancedMesh>(null)
  const m = useMemo(() => ({
    box: new RoundedBoxGeometry(0.27, 0.11, 0.27, 2, 0.025),
    seam: new THREE.BoxGeometry(0.2, 0.012, 0.03),
    tray: new RoundedBoxGeometry(1.34, 0.09, 1.98, 2, 0.04),
    body: new THREE.CylinderGeometry(0.17, 0.17, 0.44, 40).rotateZ(Math.PI / 2),
    ring: new THREE.TorusGeometry(0.172, 0.013, 8, 48).rotateY(Math.PI / 2),
    shaft: new THREE.CylinderGeometry(0.032, 0.032, 1.5, 16).rotateZ(Math.PI / 2),
    cable: new THREE.TubeGeometry(new THREE.CatmullRomCurve3([[0.1, 0.32, 1.3], [0.22, 0.36, 1.12], [0.2, 0.3, 0.92]].map((p) => new THREE.Vector3(...(p as [number, number, number])))), 20, 0.022, 8),
    cable2: new THREE.TubeGeometry(new THREE.CatmullRomCurve3([[0.1, 0.32, -1.12], [0.22, 0.35, -0.98], [0.2, 0.3, -0.86]].map((p) => new THREE.Vector3(...(p as [number, number, number])))), 20, 0.022, 8),
    dark: new THREE.MeshStandardMaterial({ color: '#17191d', metalness: 0.8, roughness: 0.42 }),
    silver: new THREE.MeshStandardMaterial({ color: '#a9afb8', metalness: 1, roughness: 0.28 }),
    glow: new THREE.MeshStandardMaterial({ color: '#2a1402', emissive: '#ff9a24', emissiveIntensity: 0 }),
  }), [])
  useLayoutEffect(() => {
    const at = new THREE.Matrix4()
    for (let i = 0; i < COLS * ROWS; i++) {
      const x = ((i % COLS) - (COLS - 1) / 2) * 0.305, z = (Math.floor(i / COLS) - (ROWS - 1) / 2) * 0.305
      cells.current!.setMatrixAt(i, at.makeTranslation(x, 0.3, z))
      seams.current!.setMatrixAt(i, at.makeTranslation(x, 0.356, z))
    }
  }, [])
  useFrame(() => {
    const g = group.current
    if (!g) return
    g.visible = S.battery > 0.004
    g.position.y = S.battery
    m.glow.emissiveIntensity = S.glow * 2.6
  })
  return (
    <group ref={group}>
      <mesh geometry={m.tray} material={m.dark} position-y={0.22} />
      <instancedMesh ref={cells} args={[m.box, m.silver, COLS * ROWS]} />
      <instancedMesh ref={seams} args={[m.seam, m.glow, COLS * ROWS]} />
      <mesh geometry={m.cable} material={m.glow} /><mesh geometry={m.cable2} material={m.glow} />
      {[1.42, -1.24].map((z) => (
        <group key={z} position={[0, 0.34, z]}>
          <mesh geometry={m.body} material={m.silver} />
          <mesh geometry={m.shaft} material={m.dark} />
          {[-0.14, 0, 0.14].map((x) => <mesh key={x} geometry={m.ring} material={m.glow} position-x={x} />)}
        </group>
      ))}
    </group>
  )
}

/**
 * One small light: the cabin lamp while the doors are open, then the battery's glow.
 * It stays in the scene all the time. Adding or removing a light makes every material rebuild, which freezes the page.
 */
export function CabinLight() {
  const light = useRef<THREE.PointLight>(null)
  useFrame(() => { if (light.current) light.current.intensity = S.glow * 5 + S.doors * (1 - S.glow) * 1.6 })
  return <pointLight ref={light} position={[0, 0.92, 0.42]} distance={3.2} decay={1.6} color="#ffc98a" intensity={0} />
}
