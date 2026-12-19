import { useRef, type RefObject } from 'react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useGSAP } from '@gsap/react'
import { scrolling } from '../config/story'
import { advance, live, wake } from './storyState'

gsap.registerPlugin(ScrollTrigger, useGSAP)

interface Options {
  root: RefObject<HTMLElement | null>
  timeline: RefObject<gsap.core.Timeline | null>
  curtain: RefObject<HTMLElement | null>
  onStop: (stop: number) => void
  enabled: boolean
}

/**
 * The page's single scroll controller.
 * - ScrollTrigger turns the scroll position into a story position.
 * - One push of the wheel, trackpad or an arrow key always goes to the next stop, and starts at once.
 *   A push during a move is remembered. A hard flick counts as one push, so it can't skip a stop.
 * - Touch screens use the browser's own scroll snapping (see .snap-stop in home.css).
 */
export function useStoryScroll({ root, timeline, curtain, onStop, enabled }: Options) {
  const jump = useRef<(stop: number) => void>(() => {})

  useGSAP(() => {
    const el = root.current
    if (!enabled || !el) return
    let offsets: number[] = []
    let last = -1
    let moving = false
    const markers = [...el.querySelectorAll<HTMLElement>('[data-stop]')]

    const toStop = (y: number) => {
      if (y <= offsets[0]) return 0
      for (let i = 1; i < offsets.length; i++) if (y < offsets[i]) return i - 1 + (y - offsets[i - 1]) / (offsets[i] - offsets[i - 1])
      return offsets.length - 1
    }
    const read = () => {
      if (moving) return // our own move already says where the story is
      live.target = toStop(window.scrollY)
      const near = Math.round(live.target)
      if (near !== last) { last = near; onStop(near) }
    }
    const measure = () => {
      moving = false
      const top = window.scrollY
      offsets = markers.map((m) => m.getBoundingClientRect().top + top)
      read()
      wake()
    }
    ScrollTrigger.create({ trigger: el, start: 'top bottom', end: 'bottom top', onUpdate: read, onRefresh: measure })
    measure()
    live.p = live.target
    timeline.current?.time(live.p)

    // Long jumps (menu links, End key) dip to black instead of racing through every scene.
    let cutting = false
    const tick = (_t: number, ms: number) => {
      const dt = Math.min(ms / 1000, 0.04)
      move(dt)
      if (!cutting && Math.abs(live.target - live.p) > 1.9 && curtain.current) {
        cutting = true
        gsap.timeline({ onComplete: () => { cutting = false } })
          .to(curtain.current, { opacity: 1, duration: 0.22 })
          .call(() => { live.p = live.target; timeline.current?.time(live.p); wake(4) })
          .to(curtain.current, { opacity: 0, duration: 0.45 }, '+=0.06')
      }
      if (!cutting && !moving) advance(dt)
      timeline.current?.time(live.p)
    }

    // ---- one push, one stop
    let y = 0, speed = 0, goal = 0, heading = 0, queued = 0, began = 0
    const left = () => Math.abs(goal - y) / window.innerHeight

    const go = (dir: number) => {
      const vh = window.innerHeight
      const end = document.documentElement.scrollHeight - vh
      const places = [...offsets.filter((o) => o < end - 4), end]
      if (!moving) { y = window.scrollY; speed = 0 }
      // Keep going from the stop we're heading for. When turning back, or starting between two stops, go from here.
      const from = moving && dir === heading ? goal : y
      const near = moving ? 8 : vh * 0.12
      const next = dir > 0 ? places.find((o) => o > from + near) : places.findLast((o) => o < from - near)
      if (next === undefined) return
      goal = next
      heading = dir
      queued = 0
      moving = true
      began = performance.now()
      // The words change straight away, so every push shows something at once.
      const stop = Math.round(toStop(goal))
      if (stop !== last) { last = stop; onStop(stop) }
      wake()
    }
    /** A push that comes too early waits for the current move, instead of being lost. */
    const push = (dir: number) => {
      if (moving && dir === heading && left() > 0.5) queued = dir
      else go(dir)
    }
    const move = (dt: number) => {
      if (!moving) return
      // A spring without bounce. It keeps its speed when the goal changes, so several pushes flow together.
      const k = scrolling.pace, off = y - goal, t = (speed + k * off) * dt, fade = Math.exp(-k * dt)
      const max = scrolling.maxSpeed * window.innerHeight
      const next = goal + (off + t) * fade
      speed = gsap.utils.clamp(-max, max, (speed - k * t) * fade)
      y = gsap.utils.clamp(y - max * dt, y + max * dt, next)
      if (queued && left() <= 0.5) go(queued)
      const done = Math.abs(goal - y) < 0.5
      if (done) y = goal
      window.scrollTo(0, y)
      live.p = live.target = toStop(y)
      wake()
      if (done) moving = false
    }

    // ---- wheel and trackpad: work out where one push ends and the next begins
    let lastTime = 0, lastDir = 0, lastSize = 0, usual = 0, pushed = 0, used = false
    const onWheel = (e: WheelEvent) => {
      if (e.ctrlKey || e.defaultPrevented || document.body.dataset.locked) return
      e.preventDefault()
      const raw = e.deltaMode === 1 ? e.deltaY * 32 : e.deltaMode === 2 ? e.deltaY * window.innerHeight : e.deltaY
      if (!raw) return
      const dir = Math.sign(raw), size = Math.abs(raw), gap = e.timeStamp - lastTime
      const since = performance.now() - began
      // A second trackpad flick starts while the first is still fading out: it suddenly gets stronger.
      const again = lastSize < 40 && size > 25 && size > lastSize * 1.8 && since > 250
      if (gap > 130 || dir !== lastDir || again) { pushed = 0; used = false; usual = size }
      usual = usual * 0.8 + size * 0.2
      lastTime = e.timeStamp
      lastDir = dir
      lastSize = size
      pushed += size
      if (!used) {
        if (pushed >= 10) { used = true; push(dir) }
        return
      }
      // Still turning steadily: carry on to the stop after. A fading flick doesn't count, and a hard spin waits longer.
      if (size > 3 && size >= usual * 0.99 && left() < 0.12 && since > (size > 150 ? 1500 : 450)) go(dir)
    }

    const onKey = (e: KeyboardEvent) => {
      if (['Home', 'End', 'Tab'].includes(e.key)) { moving = false; return }
      const at = e.target as HTMLElement
      if (e.defaultPrevented || e.ctrlKey || e.altKey || e.metaKey || document.body.dataset.locked || at.closest('input, select, textarea')) return
      if (e.key === ' ' && at.closest('a, button')) return
      const dir = e.key === 'ArrowDown' || e.key === 'PageDown' || (e.key === ' ' && !e.shiftKey) ? 1
        : e.key === 'ArrowUp' || e.key === 'PageUp' || e.key === ' ' ? -1 : 0
      if (!dir) return
      e.preventDefault()
      if (!e.repeat) push(dir)
      else if (left() < 0.12) go(dir)
    }
    // Let go when someone grabs the scroll bar.
    const onPress = (e: PointerEvent) => { if (e.clientX >= document.documentElement.clientWidth) moving = false }

    const fine = window.matchMedia('(pointer: fine)').matches
    if (fine) window.addEventListener('wheel', onWheel, { passive: false })
    else document.documentElement.classList.add('snap-story')
    window.addEventListener('keydown', onKey)
    window.addEventListener('pointerdown', onPress)
    gsap.ticker.add(tick)
    document.fonts?.ready.then(measure)

    jump.current = (stop) => {
      moving = false
      window.scrollTo(0, offsets[Math.min(stop, offsets.length - 1)] ?? 0)
    }
    return () => {
      gsap.ticker.remove(tick)
      window.removeEventListener('wheel', onWheel)
      window.removeEventListener('keydown', onKey)
      window.removeEventListener('pointerdown', onPress)
      document.documentElement.classList.remove('snap-story')
    }
  }, { dependencies: [enabled], revertOnUpdate: true })

  return jump
}
