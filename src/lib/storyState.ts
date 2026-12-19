import { gsap } from 'gsap'
import { apart, openingPose, poses, scrolling, stops, type Pose } from '../config/story'
import { firstPaint, type PaintId } from '../config/paints'

/** Everything the 3D needs to draw one frame. GSAP timelines write to it, the scene reads it. */
export const S = {
  cam: { ...poses.wide[0] } as Pose,
  shell: 0, hood: 0, doorsOut: 0, interior: 0, battery: 0, wheels: 0, glow: 0,
  doors: 0,
  carZ: 0, studio: 1, garageFade: 1,
  drive: [] as number[],
}
/** The timed opening. 0 = closed garage, 1 = car outside. */
export const I = { door: 1, lights: 1, roll: 1, cam: 1, studio: 1 }

export const live = {
  p: 0, target: 0, driveCount: 4, tall: false, dirty: 3, paused: false, sweep: 1,
}
export const wake = (frames = 3) => { live.dirty = Math.max(live.dirty, frames) }

/** Runs heavy work while the picture is resting, so it never interrupts a move. Runs anyway once the story reaches `latest`. */
export function whenCalm(work: () => void, latest = Infinity, rest = 300) {
  let calm = 0
  const t = setInterval(() => {
    calm = live.dirty <= 0 ? calm + 100 : 0
    if (calm < rest && live.p < latest) return
    clearInterval(t)
    work()
  }, 100)
  return () => clearInterval(t)
}

/** One GSAP timeline where 1 second = 1 stop. Scrolling moves its playhead. */
export function buildStory(tall: boolean, driveCount: number) {
  const set = tall ? poses.tall : poses.wide
  live.tall = tall
  live.driveCount = driveCount
  Object.assign(S.cam, set[0])
  Object.assign(S, { shell: 0, hood: 0, doorsOut: 0, interior: 0, battery: 0, wheels: 0, glow: 0, doors: 0, carZ: 0, garageFade: 1 })
  S.drive = Array.from({ length: driveCount }, () => -20)

  const tl = gsap.timeline({ paused: true, defaults: { ease: 'sine.inOut' } })
  // The camera starts moving with the very first bit of scrolling. Leaving the seat (stop 7) waits for the roof to lift.
  const soft = gsap.parseEase('sine.inOut')
  for (let i = 1; i < set.length; i++) {
    if (i === stops.apart) tl.to(S.cam, { ...set[i], duration: 0.86 }, i - 0.93)
    else tl.to(S.cam, { ...set[i], duration: 0.98, ease: (t: number) => t * 0.6 + soft(t) * 0.4 }, i - 0.99)
  }
  tl.to(S, { garageFade: 0, duration: 0.5 }, 0.1)

  // Doors open on the way to stop 5 and close after the seat view.
  tl.to(S, { doors: 1, duration: 0.6, ease: 'power2.inOut' }, stops.inside - 0.6)
  // Leaving the seat: rise out first, then come apart.
  const a = stops.apart
  tl.to(S, { doorsOut: apart.doors, duration: 0.5 }, a - 0.55)
    .to(S, { shell: apart.shell, hood: apart.hoodForward, duration: 0.55 }, a - 0.6)
    .to(S, { interior: apart.interior, duration: 0.5 }, a - 0.52)
    .to(S, { battery: apart.battery, glow: 1, duration: 0.45 }, a - 0.45)
    .to(S, { wheels: apart.wheels, duration: 0.5 }, a - 0.55)
  // Back together, then away.
  tl.to(S, { shell: 0, hood: 0, doorsOut: 0, interior: 0, battery: 0, wheels: 0, glow: 0, duration: 0.42 }, a + 0.1)
    .to(S, { doors: 0, duration: 0.3 }, a + 0.18)
    .to(S, { carZ: 14, duration: 0.4, ease: 'power2.in' }, a + 0.5)

  // Each car arrives for its stop, then leaves for the next one.
  S.drive.forEach((_, i) => {
    const at = stops.drive + i
    tl.to(S.drive, { [i]: 0, duration: 0.46, ease: 'power2.out' }, at - 0.5)
    if (i < driveCount - 1) tl.to(S.drive, { [i]: 14, duration: 0.44, ease: 'power2.in' }, at + 0.12)
  })
  tl.to({}, { duration: 0.01 }, stops.drive + driveCount)
  tl.time(live.p)
  return tl
}

/** While the car is still loading: the door lifts a little and light spills out, so it's clear something is coming. */
export const liftDoor = () => gsap.to(I, { door: 0.17, duration: 1.2, ease: 'power2.out', onUpdate: wake })

export function buildIntro(onTitle: () => void, onDone: () => void) {
  gsap.killTweensOf(I)
  Object.assign(I, { door: 0, lights: 0, roll: 0, cam: 0, studio: 0 })
  return gsap.timeline({ paused: true, onUpdate: wake, onComplete: onDone })
    .to(I, { door: 1, duration: 1, ease: 'power2.inOut', overwrite: 'auto' }, 0)
    .to(I, { lights: 0.55, duration: 0.06, ease: 'none' }, 0.3)
    .to(I, { lights: 0.1, duration: 0.06, ease: 'none' }, 0.39)
    .to(I, { lights: 1, duration: 0.25, ease: 'power2.out' }, 0.5)
    .to(I, { roll: 1, duration: 1.75, ease: 'power2.inOut' }, 0.6)
    .to(I, { cam: 1, duration: 1.9, ease: 'power2.inOut' }, 0.7)
    .to(I, { studio: 1, duration: 1.3, ease: 'sine.inOut' }, 1.1)
    .call(onTitle, undefined, 1.95)
}
export const finishIntro = () => { gsap.killTweensOf(I); Object.assign(I, { door: 1, lights: 1, roll: 1, cam: 1, studio: 1 }); wake() }
export const opening = () => (live.tall ? openingPose.tall : openingPose.wide)

/** Moves the 3D towards the scroll position, with a top speed so nothing is skipped or jerky. */
export function advance(dt: number) {
  const gap = live.target - live.p
  if (Math.abs(gap) < 0.0004) { if (gap) { live.p = live.target; wake() } return }
  const step = gap * (1 - Math.exp(-dt * scrolling.softness))
  const max = scrolling.maxStoryRate * dt
  live.p += Math.max(-max, Math.min(max, step))
  wake()
}

// ---- paint choice, shared by the buttons and the 3D car
let paint: PaintId = firstPaint
let picked = false
const listeners = new Set<() => void>()
export const paintStore = {
  get: () => paint,
  picked: () => picked,
  set(id: PaintId, byVisitor = true) {
    if (byVisitor) picked = true
    if (id === paint) return
    paint = id
    listeners.forEach((l) => l())
  },
  subscribe(l: () => void) { listeners.add(l); return () => { listeners.delete(l) } },
}
