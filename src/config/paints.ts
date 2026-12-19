// PAINT COLOURS visitors can pick. `swatch` is the button, `paint` is the 3D car.
export const paints = [
  { id: 'silver', name: 'Night silver', swatch: '#aeb4bd', paint: '#9aa1ab' },
  { id: 'amber', name: 'Low-beam amber', swatch: '#e08a1e', paint: '#d06a06' },
  { id: 'red', name: 'Brake-light red', swatch: '#a8161c', paint: '#8a0a10' },
  { id: 'green', name: 'Cedar green', swatch: '#1f5a45', paint: '#0f4632' },
  { id: 'blue', name: 'Harbour blue', swatch: '#24508f', paint: '#123c7c' },
] as const

export type PaintId = (typeof paints)[number]['id']
export const firstPaint: PaintId = 'silver'
/** The colour that sweeps over the car if the visitor hasn't chosen one yet. */
export const sweepPaint: PaintId = 'amber'
