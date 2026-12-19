// ---------------------------------------------------------------------------
// TIMINGS, SCROLL SPEED AND CAMERA. Change how the home page moves here.
// The story is a row of "stops". Stop 0 is the garage, stop 4 is the paint, etc.
// ---------------------------------------------------------------------------
export const timings = {
  /** Plays the opening faster (2 = twice as fast). */
  introSpeed: 1,
  /** Seconds for a new colour to sweep over the car. */
  paintSweep: 1.3,
}

export const scrolling = {
  /** Screen heights between two stops. Bigger = slower story. */
  stopGap: 1,
  /** The same on touch screens. Keep this at 1, so one swipe is always enough to reach the next stop. */
  stopGapTouch: 1,
  /** How quickly one scroll reaches the next stop. Bigger = quicker, 6 takes a little under a second. */
  pace: 6.4,
  /** Top speed of that move, in screen heights a second. */
  maxSpeed: 2.5,
  /** Touch screens and long jumps: top speed of the 3D, in stops a second. */
  maxStoryRate: 2.4,
  /** Touch screens: how closely the 3D follows the finger. Lower = softer, but feels heavier. */
  softness: 18,
}

export type SceneId = 'garage' | 'around' | 'paint' | 'inside' | 'apart' | 'drive'
/** First stop of each scene. */
export const stops = { garage: 0, around: 1, paint: 4, inside: 5, apart: 7, drive: 8 } as const

/**
 * Camera for each stop. az: degrees around the car (0 = front, 90 = the car's left side).
 * el: degrees up. r: distance in metres. x, y, z: the point it looks at.
 * sx / sy: slides the picture sideways / up so the text has clear space (part of the screen).
 */
export interface Pose { az: number; el: number; r: number; x: number; y: number; z: number; sx: number; sy: number }
export const poses: { wide: Pose[]; tall: Pose[] } = {
  wide: [
    { az: 36, el: 8, r: 8.2, x: 0, y: 0.5, z: 0, sx: 0.2, sy: 0.07 }, // 0 garage, after rolling out
    { az: 16, el: 6, r: 7.2, x: 0, y: 0.5, z: 0.3, sx: 0.2, sy: 0 }, // 1 front
    { az: 88, el: 5, r: 9.6, x: 0, y: 0.5, z: 0.2, sx: 0.18, sy: 0 }, // 2 side
    { az: 150, el: 13, r: 8.0, x: 0, y: 0.5, z: 0, sx: 0.2, sy: 0 }, // 3 rear
    { az: 44, el: 13, r: 8.8, x: 0, y: 0.45, z: 0.1, sx: 0.2, sy: 0 }, // 4 paint
    { az: 66, el: 18, r: 8.6, x: 0, y: 0.6, z: 0.2, sx: 0.2, sy: 0 }, // 5 doors open
    { az: 150, el: 20, r: 1.3, x: 0, y: 0.6, z: 0.8, sx: 0.14, sy: 0 }, // 6 inside
    { az: 50, el: 18, r: 12.6, x: 0, y: 1.3, z: 0.1, sx: 0.17, sy: 0 }, // 7 taken apart
    { az: 40, el: 8, r: 8.8, x: 0, y: 0.6, z: 0, sx: 0.2, sy: 0 }, // 8+ drive-through
  ],
  tall: [
    { az: 30, el: 9, r: 13.6, x: 0, y: 0.5, z: 0, sx: 0, sy: 0.12 },
    { az: 14, el: 7, r: 10.6, x: 0, y: 0.5, z: 0.3, sx: 0, sy: 0.14 },
    { az: 64, el: 7, r: 15.4, x: 0, y: 0.5, z: 0.2, sx: 0, sy: 0.14 },
    { az: 160, el: 14, r: 11.8, x: 0, y: 0.5, z: 0, sx: 0, sy: 0.14 },
    { az: 34, el: 15, r: 13.8, x: 0, y: 0.45, z: 0.1, sx: 0, sy: 0.17 },
    { az: 48, el: 22, r: 14.2, x: 0, y: 0.6, z: 0.1, sx: 0, sy: 0.15 },
    { az: 152, el: 20, r: 1.32, x: 0, y: 0.6, z: 0.8, sx: -0.02, sy: 0.14 },
    { az: 38, el: 19, r: 20.5, x: 0, y: 1.3, z: 0.1, sx: 0, sy: 0.14 },
    { az: 32, el: 10, r: 14.6, x: 0, y: 0.6, z: 0, sx: 0, sy: 0.14 },
  ],
}
/** Camera at the very start, facing the closed garage door. */
export const openingPose: { wide: Pose; tall: Pose } = {
  wide: { az: 0, el: 5, r: 8.6, x: 0, y: 1.15, z: -3.4, sx: 0, sy: 0 },
  tall: { az: 0, el: 4, r: 11.5, x: 0, y: 1.15, z: -3.4, sx: 0, sy: 0.06 },
}

/** How far each part travels when the car comes apart, in metres. */
export const apart = { shell: 2.0, hoodForward: 0.45, doors: 1.05, interior: 1.02, battery: 0.2, wheels: 0.8 }
export const doorAngle = 62

/** The 3D viewer on the car pages and the About page. */
export const viewer = {
  /** Degrees around the car for the Front, Side and Rear buttons. */
  angles: { front: 38, side: 90, rear: 146 },
  /** Camera distance in metres, and degrees above the floor. */
  distance: 8.5,
  height: 8,
  /** Lens angle. Smaller = closer. */
  lens: 27,
  /** How fast the car on the About page turns by itself, in degrees a second. */
  drift: 5,
}
