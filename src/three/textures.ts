import * as THREE from 'three'

const canvasTexture = (w: number, h: number, draw: (c: CanvasRenderingContext2D) => void) => {
  const el = document.createElement('canvas')
  el.width = w; el.height = h
  draw(el.getContext('2d')!)
  const t = new THREE.CanvasTexture(el)
  t.colorSpace = THREE.SRGBColorSpace
  return t
}
/** Soft dark shape under a car. */
export const shadowTexture = () => canvasTexture(256, 512, (c) => {
  c.filter = 'blur(26px)'
  c.fillStyle = '#000'
  c.beginPath(); c.roundRect(58, 58, 140, 396, 40); c.fill(); c.fill()
})
/** Round lamp glow. */
export const glowTexture = () => canvasTexture(128, 128, (c) => {
  const g = c.createRadialGradient(64, 64, 0, 64, 64, 64)
  g.addColorStop(0, 'rgba(255,250,238,1)'); g.addColorStop(0.12, 'rgba(255,232,196,.6)')
  g.addColorStop(0.4, 'rgba(255,196,120,.13)'); g.addColorStop(1, 'rgba(255,180,90,0)')
  c.fillStyle = g; c.fillRect(0, 0, 128, 128)
})
/** Headlight beams on the floor. The lamps are at the top edge. */
export const beamTexture = () => canvasTexture(256, 512, (c) => {
  c.filter = 'blur(16px)'
  c.globalCompositeOperation = 'lighter'
  for (const x of [92, 164]) {
    const g = c.createLinearGradient(0, 20, 0, 480)
    g.addColorStop(0, 'rgba(255,226,180,.75)'); g.addColorStop(0.35, 'rgba(255,214,160,.3)'); g.addColorStop(1, 'rgba(255,200,140,0)')
    c.fillStyle = g
    const d = x < 128 ? -1 : 1
    c.beginPath(); c.moveTo(x - 12, 24); c.lineTo(x + 12, 24); c.lineTo(x + 34 + d * 34, 480); c.lineTo(x - 34 + d * 34, 480); c.fill()
  }
})
