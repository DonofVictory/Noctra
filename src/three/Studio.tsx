import { Component, memo, type ReactNode } from 'react'
import { Environment, Lightformer } from '@react-three/drei'

export function Floor() {
  return (
    <mesh rotation-x={-Math.PI / 2}>
      <planeGeometry args={[60, 60]} />
      <meshStandardMaterial color="#0c0d10" roughness={0.5} metalness={0.3} envMapIntensity={0.3} />
    </mesh>
  )
}

/** Studio light strips that the paint reflects. Kept separate so it is only built once. */
export const Studio = memo(function Studio({ phone }: { phone: boolean }) {
  return (
    <Environment resolution={phone ? 128 : 256} frames={1}>
      <color attach="background" args={['#020203']} />
      <Lightformer form="rect" intensity={5} position={[0, 6, 0]} rotation-x={Math.PI / 2} scale={[1.6, 9, 1]} color="#f4f7ff" />
      <Lightformer form="rect" intensity={2.2} position={[4.5, 4, 2]} target={[0, 0, 0]} scale={[0.6, 8, 1]} color="#ffffff" />
      <Lightformer form="rect" intensity={2.2} position={[-4.5, 4, 2]} target={[0, 0, 0]} scale={[0.6, 8, 1]} color="#dfe7f5" />
      <Lightformer form="rect" intensity={1.5} position={[7, 1.2, 1]} target={[0, 0.6, 0]} scale={[9, 1.1, 1]} color="#cfd8e8" />
      <Lightformer form="rect" intensity={1.5} position={[-7, 1.2, 1]} target={[0, 0.6, 0]} scale={[9, 1.1, 1]} color="#cfd8e8" />
      <Lightformer form="rect" intensity={1.6} position={[0, 1.6, 8]} target={[0, 0.6, 0]} scale={[7, 0.8, 1]} color="#ffe9cc" />
      <Lightformer form="rect" intensity={3.4} position={[0, 1.8, -8]} target={[0, 0.6, 0]} scale={[7, 0.7, 1]} color="#ffa63d" />
    </Environment>
  )
})

/** If anything in the 3D breaks, the page switches to still pictures. */
export class Guard extends Component<{ onFail: (why: string) => void; children: ReactNode }, { failed: boolean }> {
  state = { failed: false }
  static getDerivedStateFromError() { return { failed: true } }
  componentDidCatch(error: Error) { this.props.onFail(error.message) }
  render() { return this.state.failed ? null : this.props.children }
}
