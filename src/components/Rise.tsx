import { useEffect, useRef, useState } from 'react'

/**
 * A heading whose words slide up one after another when it comes into view.
 * On the home page `scene` hands control to the story, so the words rise each time their scene arrives.
 */
export function Rise({ children, scene = false }: { children: string; scene?: boolean }) {
  const box = useRef<HTMLSpanElement>(null)
  const [seen, setSeen] = useState(false)
  useEffect(() => {
    if (scene || !box.current) return
    const watch = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setSeen(true); watch.disconnect() } }, { rootMargin: '0px 0px -8% 0px' })
    watch.observe(box.current)
    return () => watch.disconnect()
  }, [scene])
  return (
    <span className="rise" ref={box} data-seen={scene ? undefined : seen}>
      {children.split(' ').map((word, i) => (
        <span key={i}>{i > 0 && ' '}<span className="rise-slot"><span className="rise-word" style={{ '--i': i } as React.CSSProperties}>{word}</span></span></span>
      ))}
    </span>
  )
}
