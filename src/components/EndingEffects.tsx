import { memo, useEffect } from 'react'
import { useThree } from '@react-three/fiber'
import { ShaderMount } from '@paper-design/shaders-react'
import { defaultObjectSizing, getShaderColorFromString, liquidMetalFragmentShader, LiquidMetalShapes, ShaderFitOptions } from '@paper-design/shaders'
import { ShaderGradient, ShaderGradientCanvas } from '@shadergradient/react'

// MOVING GRADIENT: colours and movement.
const gradient = { color1: '#f0680c', color2: '#3d1403', color3: '#000000', uSpeed: 0.14, uStrength: 2, uDensity: 1.3 }
// LIQUID LOGO: finish, size and speed.
const metal = { colorBack: '#00000000', colorTint: '#ffffff', speed: 0.35, distortion: 0.06, repetition: 2.2, softness: 0.3, contour: 0.45, shiftRed: 0.14, shiftBlue: 0.1, angle: 62, scale: 0.92 }

/** Draws for a moment to get ready, then sleeps until the ending is on screen. */
function Sleep({ moving }: { moving: boolean }) {
  const setFrameloop = useThree((s) => s.setFrameloop)
  useEffect(() => {
    if (moving) { setFrameloop('always'); return }
    const t = setTimeout(() => setFrameloop('never'), 900)
    return () => clearTimeout(t)
  }, [moving, setFrameloop])
  return null
}

// `memo` keeps these from being rebuilt each time the story reaches a new stop.
export const MovingGradient = memo(function MovingGradient({ moving }: { moving: boolean }) {
  return (
    <ShaderGradientCanvas style={{ position: 'absolute', inset: 0 }} pixelDensity={1} fov={40} pointerEvents="none" lazyLoad={false}>
      <ShaderGradient control="props" type="waterPlane" animate={moving ? 'on' : 'off'} lightType="3d" grain="off" reflection={0.1} brightness={0.85}
        cAzimuthAngle={180} cPolarAngle={100} cDistance={3.2} cameraZoom={1} positionX={0} positionY={0.6} positionZ={0}
        rotationX={0} rotationY={10} rotationZ={50} {...gradient} />
      <Sleep moving={moving} />
    </ShaderGradientCanvas>
  )
})

const size = defaultObjectSizing
const uniforms = {
  u_colorBack: getShaderColorFromString(metal.colorBack), u_colorTint: getShaderColorFromString(metal.colorTint),
  // Made from noctra-mark.svg by `npm run logo`. Run that again if the logo changes.
  u_image: `${import.meta.env.BASE_URL}noctra-mark-liquid.png`, u_isImage: true, u_shape: LiquidMetalShapes.none,
  u_contour: metal.contour, u_distortion: metal.distortion, u_softness: metal.softness, u_repetition: metal.repetition,
  u_shiftRed: metal.shiftRed, u_shiftBlue: metal.shiftBlue, u_angle: metal.angle,
  u_fit: ShaderFitOptions.contain, u_scale: metal.scale, u_rotation: 0, u_offsetX: 0, u_offsetY: 0,
  u_originX: size.originX, u_originY: size.originY, u_worldWidth: 0, u_worldHeight: 0,
}
const mipmaps = ['u_image']
export const LiquidLogo = memo(function LiquidLogo({ moving }: { moving: boolean }) {
  return <ShaderMount fragmentShader={liquidMetalFragmentShader} uniforms={uniforms} mipmaps={mipmaps} speed={moving ? metal.speed : 0} style={{ position: 'absolute', inset: 0 }} aria-hidden="true" />
})
