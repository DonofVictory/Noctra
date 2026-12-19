import { Rise } from '../components/Rise'
import { lazy, Suspense, useCallback, useRef, useState } from 'react'
import { Link } from 'react-router'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useGSAP } from '@gsap/react'
import { about, site } from '../config/site'
import { viewer } from '../config/story'
import { hasWebGL, useMedia } from '../lib/support'
import { useTitle } from '../lib/useTitle'
import { newView, type View } from '../lib/view'

gsap.registerPlugin(ScrollTrigger, useGSAP)
const Showroom = lazy(() => import('../three/Showroom'))
const picture = (name: string) => `${import.meta.env.BASE_URL}stills/making-${name}.webp`

export default function About() {
  useTitle('About')
  const reduced = useMedia('(prefers-reduced-motion: reduce)')
  const phone = useMedia('(max-width: 600px)')
  const [failed, setFailed] = useState(() => !hasWebGL())
  const live = !reduced && !failed
  const [ready, setReady] = useState(false)
  const [step, setStep] = useState(0)
  const making = useRef<HTMLElement>(null)
  const [view] = useState<View>(() => newView(viewer.angles.front))
  const onReady = useCallback(() => setReady(true), [])
  const onFail = useCallback(() => setFailed(true), [])
  if (import.meta.env.DEV) Object.assign(window, { noctraView: view })

  useGSAP(() => {
    if (!live || !making.current) return
    const last = about.steps.length - 1
    let before = 0
    const read = (progress: number) => {
      // Every bit of scrolling turns the car. The cut sweeps along it on the way to the next step.
      view.turn(view.to + (progress - before) * 150)
      before = progress
      const at = progress * last, whole = Math.min(Math.floor(at), last)
      view.goTo(whole + gsap.utils.clamp(0, 1, (at - whole - 0.08) / 0.84))
      setStep(Math.round(view.toStep))
    }
    ScrollTrigger.create({ trigger: making.current, start: 'top top', end: 'bottom bottom', onUpdate: (s) => read(s.progress), onRefresh: (s) => read(s.progress) })
    // Turn slowly only while it can be seen.
    if (ready) ScrollTrigger.create({ trigger: making.current, start: 'top bottom', end: 'bottom top', onToggle: (s) => view.setDrift(s.isActive) })
    return () => view.setDrift(false)
  }, { dependencies: [live, ready], revertOnUpdate: true })

  return (
    <main id="content" tabIndex={-1} className="about">
      <section className="page about-intro">
        <h1><Rise>{about.title}</Rise></h1>
        <p className="lead">{about.text}</p>
      </section>

      <section className="making" ref={making} data-live={live} aria-label="How the car was made" style={{ '--count': about.steps.length } as React.CSSProperties}>
        {live ? (
          <div className="making-pane">
            <div className="making-screen" aria-hidden="true">
              <img src={picture('wire')} alt="" />
              <div className="viewer-3d" data-shown={ready}>
                <Suspense fallback={null}><Showroom making file={phone ? 'hero-phone' : 'hero'} view={view} onReady={onReady} onFail={onFail} /></Suspense>
              </div>
            </div>
            <div className="making-words">
              {about.steps.map((s, i) => <div key={s.title} data-on={step === i}><h2><Rise scene>{s.title}</Rise></h2><p>{s.text}</p></div>)}
            </div>
          </div>
        ) : about.steps.map((s) => (
          <div className="making-still" key={s.title}>
            <img src={picture(s.picture)} alt={s.alt} loading="lazy" width="1200" height="750" />
            <div><h2>{s.title}</h2><p>{s.text}</p></div>
          </div>
        ))}
      </section>

      <section className="page split facts-split">
        <h2><Rise>{about.realTitle}</Rise></h2>
        <dl className="real">{about.real.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
      </section>

      <section className="pitch">
        <h2><Rise>{about.pitchTitle}</Rise></h2>
        <p>{about.pitch}</p>
        {site.builder.url
          ? <a className="button" href={site.builder.url}>Talk to {site.builder.name}</a>
          : <p className="note">Built by {site.builder.name}.</p>}
        <p><Link to="/credits">See who made the 3D models</Link></p>
      </section>
    </main>
  )
}
