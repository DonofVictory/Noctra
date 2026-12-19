import { useEffect, useRef } from 'react'
import { gsap } from 'gsap'
import { useMedia } from '../lib/support'

/** A ring that trails the mouse. It opens up over links, and says "Drag" over a 3D car. Not used on touch screens. */
export function CursorRing() {
  const wanted = useMedia('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)')
  const ring = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const el = ring.current
    if (!wanted || !el) return
    const x = gsap.quickTo(el, 'x', { duration: 0.28, ease: 'power3' })
    const y = gsap.quickTo(el, 'y', { duration: 0.28, ease: 'power3' })
    let here = false
    const mode = (at: Element | null) => {
      const over = at?.closest('.viewer-screen[data-live="true"]') ? 'drag'
        : at?.closest('input:not([type="radio"]), select, textarea') ? 'off'
          : at?.closest('a, button, label') ? 'link' : 'idle'
      if (el.dataset.over !== over) el.dataset.over = over
    }
    const follow = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return
      if (!here) { here = true; gsap.set(el, { x: e.clientX, y: e.clientY }) } // start at the mouse, not in a corner
      x(e.clientX)
      y(e.clientY)
      mode(e.target as Element)
    }
    const leave = () => { here = false; el.dataset.over = 'off' }
    window.addEventListener('pointermove', follow, { passive: true })
    document.documentElement.addEventListener('pointerleave', leave)
    return () => {
      window.removeEventListener('pointermove', follow)
      document.documentElement.removeEventListener('pointerleave', leave)
      gsap.killTweensOf(el)
    }
  }, [wanted])
  if (!wanted) return null
  return <div className="cursor-ring" ref={ring} data-over="off" aria-hidden="true"><span>Drag</span></div>
}
