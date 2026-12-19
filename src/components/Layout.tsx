import { useEffect, useRef, useState } from 'react'
import { Link, NavLink, Outlet, useLocation, useNavigationType } from 'react-router'
import { useSaved } from '../lib/savedCars'
import { useMedia } from '../lib/support'
import { CursorRing } from './CursorRing'
import { Footer } from './Footer'
import { Logo } from './Logo'

const links = [['/', 'Home'], ['/cars', 'Cars'], ['/sell', 'Sell your car'], ['/saved', 'Saved'], ['/about', 'About'], ['/contact', 'Contact']] as const

export function Layout() {
  const [wanted, setOpen] = useState(false)
  const { pathname } = useLocation()
  const saved = useSaved().length
  const small = useMedia('(max-width: 960px)')
  const [away, setAway] = useState(false)
  // Once you scroll, the bar folds into a small logo and a menu button, so the cars get the screen.
  const folded = small || away
  const open = wanted && folded
  useEffect(() => {
    const look = () => { setAway((was) => window.scrollY > (was ? 60 : 160)); if (window.scrollY < 60 && !matchMedia('(max-width: 960px)').matches) setOpen(false) }
    look()
    window.addEventListener('scroll', look, { passive: true })
    return () => window.removeEventListener('scroll', look)
  }, [])
  const how = useNavigationType()
  const shown = useRef(pathname)
  // A new page starts at the top, with the keyboard there too. Back and Forward return to where you were.
  useEffect(() => {
    if (shown.current === pathname) return
    shown.current = pathname
    if (how === 'POP') return
    window.scrollTo(0, 0)
    document.getElementById('content')?.focus({ preventScroll: true })
  }, [pathname, how])
  useEffect(() => {
    if (!open) return
    if (small) document.body.dataset.locked = 'true' // the menu covers a phone, so the page behind holds still
    const close = (e: KeyboardEvent) => { if (e.key === 'Escape') { setOpen(false); document.getElementById('menu-button')?.focus() } }
    const away = (e: PointerEvent) => { if (!(e.target as Element).closest('.bar')) setOpen(false) }
    window.addEventListener('keydown', close)
    window.addEventListener('pointerdown', away)
    return () => { delete document.body.dataset.locked; window.removeEventListener('keydown', close); window.removeEventListener('pointerdown', away) }
  }, [open, small])

  return (
    <>
      <a className="skip-link" href="#content">Skip to content</a>
      <header className="top">
        <div className="bar" data-open={open} data-folded={folded} data-small={small}>
          <Link to="/" aria-label="Noctra home" onClick={() => setOpen(false)}><Logo /></Link>
          <nav id="main-menu" aria-label="Main">
            {links.map(([to, label]) => <NavLink key={to} to={to} end={to === '/'} onClick={() => setOpen(false)}>{label}{to === '/saved' && saved > 0 && ` (${saved})`}</NavLink>)}
          </nav>
          <Link className="button small" to="/cars">Browse cars</Link>
          <button id="menu-button" className="menu-button" type="button" aria-expanded={open} aria-controls="main-menu" onClick={() => setOpen(!open)}>
            {open ? 'Close' : 'Menu'}
          </button>
        </div>
      </header>
      <Outlet />
      <Footer />
      <CursorRing />
    </>
  )
}
