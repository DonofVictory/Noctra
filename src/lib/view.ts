/** Shared between a page and its 3D viewer. The page sets where to go, the 3D eases there. */
export interface View {
  /** Degrees around the car: now, and where it is turning to. */
  az: number
  to: number
  /** About page: 0 = lines, 1 = clay, 2 = finished. Now, and where it is going. */
  step: number
  toStep: number
  /** Turn slowly by itself. */
  drift: boolean
  wake: () => void
  turn: (to: number) => void
  jump: (to: number) => void
  goTo: (step: number) => void
  setDrift: (on: boolean) => void
}

export function newView(az: number): View {
  const view: View = {
    az, to: az, step: 0, toStep: 0, drift: false, wake: () => {},
    turn(to) { view.to = to; view.wake() },
    jump(to) { view.az = view.to = to; view.wake() },
    goTo(step) { view.toStep = step; view.wake() },
    setDrift(on) { view.drift = on; view.wake() },
  }
  return view
}
