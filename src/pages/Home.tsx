import { lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react'
import { preload } from 'react-dom'
import { Link } from 'react-router'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useGSAP } from '@gsap/react'
import { home } from '../config/site'
import { carName, driveThrough, formatMiles, formatPrice } from '../config/cars'
import { scrolling, stops, timings } from '../config/story'
import { sweepPaint } from '../config/paints'
import { I, S, buildIntro, buildStory, finishIntro, liftDoor, live, paintStore, wake, whenCalm } from '../lib/storyState'
import { useTitle } from '../lib/useTitle'
import { useStoryScroll } from '../lib/useStoryScroll'
import { hasWebGL, useMedia } from '../lib/support'
import { Rise } from '../components/Rise'
import { PaintPicker } from '../components/PaintPicker'
import '../styles/home.css'

const Stage = lazy(() => import('../three/Stage'))
const LiquidLogo = lazy(() => import('../components/EndingEffects').then((m) => ({ default: m.LiquidLogo })))
const MovingGradient = lazy(() => import('../components/EndingEffects').then((m) => ({ default: m.MovingGradient })))

const still = (name: string, size: string) => `${import.meta.env.BASE_URL}stills/${name}-${size}.webp`
/** A picture taken from our own 3D scene. */
function Still({ name, alt = '', eager }: { name: string; alt?: string; eager?: boolean }) {
  return (
    <picture className="still">
      <source media="(max-aspect-ratio: 11/20)" srcSet={still(name, 'phone')} />
      <source media="(max-aspect-ratio: 19/20)" srcSet={still(name, 'tablet')} />
      <img src={still(name, 'desktop')} alt={alt} loading={eager ? 'eager' : 'lazy'} fetchPriority={eager ? 'high' : 'auto'} />
    </picture>
  )
}

const top = (step: number) => ({ top: `calc(${step} * var(--gap) * 100svh)` })
const steps = (count: number) => ({ '--steps': count }) as React.CSSProperties

export default function Home() {
  useTitle()
  const reduced = useMedia('(prefers-reduced-motion: reduce)')
  const phone = useMedia('(max-width: 600px), (pointer: coarse) and (max-height: 500px)')
  const tall = useMedia('(max-aspect-ratio: 19/20)')
  const touch = !useMedia('(pointer: fine)')
  const [failed, setFailed] = useState(() => !hasWebGL())
  const isLive = !reduced && !failed

  const cars = phone ? driveThrough.slice(0, 3) : driveThrough
  const endStop = stops.drive + cars.length

  // Fetch the car straight away, while the garage is being set up.
  if (isLive) preload(`${import.meta.env.BASE_URL}models/${phone ? 'hero-phone' : 'hero'}.glb`, { as: 'fetch', crossOrigin: 'anonymous' })

  const root = useRef<HTMLDivElement>(null)
  const curtain = useRef<HTMLDivElement>(null)
  const ending = useRef<HTMLElement>(null)
  const story = useRef<gsap.core.Timeline | null>(null)
  const intro = useRef<gsap.core.Timeline | null>(null)
  const [stop, setStop] = useState(0)
  const [fromTop] = useState(() => window.scrollY < 80)
  const [shown, setShown] = useState(false) // live 3D has taken over from the picture
  const [carReady, setCarReady] = useState(false)
  const [title, setTitle] = useState(true)
  const [introOn, setIntroOn] = useState(true)
  const [atEnd, setAtEnd] = useState(false)
  const [endReady, setEndReady] = useState(false)

  useGSAP(() => {
    if (!isLive) return
    story.current = buildStory(tall, cars.length)
    wake()
    return () => { story.current = null }
  }, { dependencies: [isLive, tall, cars.length], revertOnUpdate: true })

  useGSAP(() => {
    if (!isLive) { finishIntro(); return }
    if (window.scrollY > 80) { finishIntro(); setTitle(true); setIntroOn(false); return }
    intro.current = buildIntro(() => setTitle(true), () => setIntroOn(false))
    return () => { intro.current = null }
  }, { dependencies: [isLive], revertOnUpdate: true })

  const onStop = useCallback((s: number) => {
    setStop(s)
    // Scrolling on during the opening finishes it quickly instead of fighting it.
    if (s > 0 && intro.current && intro.current.progress() < 1) intro.current.timeScale(5).play()
    if (s === stops.paint && !paintStore.picked()) paintStore.set(sweepPaint, false)
  }, [])
  const jump = useStoryScroll({ root, timeline: story, curtain, onStop, enabled: isLive })

  const onGarage = useCallback(() => {
    setShown(true)
    if (intro.current && intro.current.progress() === 0) liftDoor()
  }, [])
  const onReady = useCallback(() => {
    setCarReady(true)
    // The words are there while loading. They step aside for the opening, then the name returns.
    if (intro.current && live.target < 0.5) setTitle(false)
    intro.current?.timeScale(timings.introSpeed).play()
  }, [])
  const onFail = useCallback((why: string) => {
    console.info('Showing still pictures instead of live 3D:', why)
    setFailed(true)
  }, [])
  const skipIntro = () => { intro.current?.progress(1); finishIntro(); setTitle(true); setIntroOn(false) }

  // Preparing the ending takes a moment, so do it the first time the visitor rests, never while something moves.
  useEffect(() => {
    if (!isLive || endReady || introOn) return
    return whenCalm(() => setEndReady(true), Infinity, 1200)
  }, [isLive, introOn, endReady])

  // Pause the car once the ending covers it, so only two live canvases ever run.
  useGSAP(() => {
    if (!isLive || !ending.current) return
    const cover = (covered: boolean) => {
      live.paused = covered
      setAtEnd(covered)
      if (!covered) wake()
    }
    ScrollTrigger.create({ trigger: ending.current, start: 'top 8px', end: 'bottom top', onToggle: (self) => cover(self.isActive) })
    return () => { live.paused = false }
  }, { dependencies: [isLive], revertOnUpdate: true })

  // Lets the screenshot and test scripts place the story exactly. Left out of the published site.
  useEffect(() => {
    if (!import.meta.env.DEV) return
    Object.assign(window, { noctra: { live, S, I, jump: (s: number) => jump.current(s), skipIntro, story, intro, paintStore, wake, gsap } })
  })

  const on = (first: number, count = 1) => !isLive || (stop >= first && stop < first + count)
  const rail = [['Opening', 0], ['Around', stops.around], ['Paint', stops.paint], ['Inside', stops.inside], ['Apart', stops.apart], ['Cars', stops.drive], ['End', endStop]] as const

  return (
    <main id="content" tabIndex={-1} className="home" data-live={isLive} style={{ '--gap': touch ? scrolling.stopGapTouch : scrolling.stopGap } as React.CSSProperties}>
      <div className="story" ref={root}>
        {isLive && (
          <div className="stage" aria-hidden="true">
            {fromTop && <Still name="opening" eager />}
            <div className="canvas" data-shown={shown}>
              <Suspense fallback={null}><Stage phone={phone} loadCars={!introOn} driveCars={cars} onGarage={onGarage} onReady={onReady} onFail={onFail} /></Suspense>
            </div>
            <div className="scrim" data-off={stop === 0 && !title} />
            <div className="curtain" ref={curtain} />
          </div>
        )}

        <section className="scene hero" id="garage" style={steps(1)}>
          {!isLive && <Still name="garage" eager alt="A silver concept car outside its garage at night" />}
          <i className="snap-stop" data-stop style={top(0)} />
          <div className="pane">
            <div className="words" data-on={on(0) && (title || !isLive)}>
              <h1>{home.garage.title}</h1>
              <p>{home.garage.text}</p>
              <Link className="button" to="/cars">Browse cars</Link>
            </div>
            {isLive && introOn && !carReady && stop === 0 && <p className="opening-note">{home.garage.opening}</p>}
            {isLive && introOn && carReady && <button type="button" className="skip-intro" onClick={skipIntro}>Skip intro</button>}
          </div>
        </section>

        <section className="scene" id="around" style={steps(3)}>
          {!isLive && <Still name="around" alt="The car from the side" />}
          {home.around.facts.map((f, i) => <i key={f.value} className="snap-stop" data-stop style={top(i)} />)}
          <div className="pane">
            <div className="words" data-on={on(stops.around, 3)}>
              <h2><Rise scene>{home.around.title}</Rise></h2>
              <ul className="facts">
                {home.around.facts.map((f, i) => (
                  <li key={f.value} data-on={on(stops.around + i)}><strong>{f.value}</strong> {f.text}</li>
                ))}
              </ul>
              <p className="note">{home.around.note}</p>
            </div>
          </div>
        </section>

        <section className="scene" id="paint" style={steps(1)}>
          {!isLive && <Still name="paint" alt="The car in amber paint" />}
          <i className="snap-stop" data-stop style={top(0)} />
          <div className="pane">
            <div className="words" data-on={on(stops.paint)}>
              <h2><Rise scene>{home.paint.title}</Rise></h2>
              {isLive ? <><p>{home.paint.text}</p><PaintPicker /></> : <p>Silver, amber, red, green or blue. This one is amber.</p>}
            </div>
          </div>
        </section>

        <section className="scene" id="inside" style={steps(2)}>
          {!isLive && <Still name="inside" alt="The car with both doors open, showing tan and black seats" />}
          <i className="snap-stop" data-stop style={top(0)} />
          <i className="snap-stop" data-stop style={top(1)} />
          <div className="pane">
            <div className="words swap">
              <div data-on={on(stops.inside)}><h2><Rise scene>{home.inside.title}</Rise></h2><p>{home.inside.text}</p></div>
              <div data-on={on(stops.inside + 1)}><h3><Rise scene>{home.inside.secondTitle}</Rise></h3><p>{home.inside.secondText}</p></div>
            </div>
          </div>
        </section>

        <section className="scene" id="apart" style={steps(1)}>
          {!isLive && <Still name="apart" alt="The car taken apart: body, seats, battery, motors and wheels" />}
          <i className="snap-stop" data-stop style={top(0)} />
          <div className="pane">
            <div className="words" data-on={on(stops.apart)}>
              <h2><Rise scene>{home.apart.title}</Rise></h2>
              <p>{home.apart.text}</p>
              <p className="note">{home.apart.note}</p>
            </div>
          </div>
        </section>

        <section className="scene" id="drive" style={steps(cars.length)}>
          {!isLive && <Still name="drive" alt="An electric sedan in the showroom" />}
          {cars.map((c, i) => <i key={c.slug} className="snap-stop" data-stop style={top(i)} />)}
          <div className="pane">
            <div className="words" data-on={on(stops.drive, cars.length)}>
              <h2><Rise scene>{home.drive.title}</Rise></h2>
              <ul className="passing">
                {cars.map((c, i) => (
                  <li key={c.slug} data-on={on(stops.drive + i)}>
                    <Link to={`/cars/${c.slug}`} onFocus={(e) => { if (isLive && stop !== stops.drive + i && e.currentTarget.matches(':focus-visible')) jump.current(stops.drive + i) }}>
                      <strong>{carName(c)}</strong>
                      <span className="price">{formatPrice(c.price)}</span>
                      <span>{c.year}, {c.fuel.toLowerCase()}, {formatMiles(c.miles)}</span>
                      <span className="go">See this car</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        <i className="snap-stop last" data-stop />
      </div>

      <section className="ending" id="ending" ref={ending}>
        <div className="gradient" aria-hidden="true">
          {isLive && endReady && !phone && <Suspense fallback={null}><MovingGradient moving={atEnd} /></Suspense>}
        </div>
        <div className="ending-words">
          <div className="liquid" role="img" aria-label="Noctra logo">
            <img src={`${import.meta.env.BASE_URL}noctra-mark.svg`} alt="" />
            {isLive && endReady && <Suspense fallback={null}><LiquidLogo moving={atEnd} /></Suspense>}
          </div>
          <h2><Rise>{home.ending.title}</Rise></h2>
          <p>{home.ending.text}</p>
          <Link className="button" to="/cars">{home.ending.button}</Link>
        </div>
      </section>

      {isLive && (
        <nav className="rail" aria-label="Story scenes">
          {rail.map(([label, s], i) => {
            const active = stop >= s && stop < (rail[i + 1]?.[1] ?? Infinity)
            return <button key={label} type="button" aria-current={active ? 'true' : undefined} onClick={() => jump.current(s)}><span>{label}</span></button>
          })}
        </nav>
      )}
    </main>
  )
}
