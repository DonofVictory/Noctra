import { Rise } from '../components/Rise'
import { lazy, Suspense, useCallback, useState } from 'react'
import { Link, useParams } from 'react-router'
import { carName, carPicture, cars, formatMiles, formatPrice, type Car } from '../config/cars'
import { viewer } from '../config/story'
import { SaveButton } from '../components/CarBits'
import { CheckedForm } from '../components/CheckedForm'
import { emailField, nameField, needed, type FieldInfo } from '../lib/formChecks'
import { hasWebGL, useMedia } from '../lib/support'
import { useTitle } from '../lib/useTitle'
import { newView, type View } from '../lib/view'

const Showroom = lazy(() => import('../three/Showroom'))
type Angle = keyof typeof viewer.angles
const angles = Object.keys(viewer.angles) as Angle[]
const label: Record<Angle, string> = { front: 'Front', side: 'Side', rear: 'Rear' }

/** Picture first. The live 3D car only loads when someone asks for it. */
function Viewer({ car }: { car: Car }) {
  const still = useMedia('(prefers-reduced-motion: reduce)')
  const [angle, setAngle] = useState<Angle>('front')
  const [wanted, setWanted] = useState(false)
  const [ready, setReady] = useState(false)
  const [problem, setProblem] = useState(false)
  const [view] = useState<View>(() => newView(viewer.angles.front))
  const [drag, setDrag] = useState<{ x: number; to: number } | null>(null)
  const onReady = useCallback(() => setReady(true), [])
  const onFail = useCallback(() => { setProblem(true); setWanted(false); setReady(false) }, [])

  const show = (a: Angle) => {
    setAngle(a)
    // Take the short way round.
    view.turn(viewer.angles[a] + 360 * Math.round((view.to - viewer.angles[a]) / 360))
  }
  const start = () => {
    if (!hasWebGL()) { setProblem(true); return }
    view.jump(viewer.angles[angle])
    setProblem(false)
    setWanted(true)
  }
  if (import.meta.env.DEV) Object.assign(window, { noctraView: view })

  return (
    <div className="viewer">
      <div
        className="viewer-screen" data-live={ready} data-drag={!!drag}
        onPointerDown={(e) => { if (ready) { e.currentTarget.setPointerCapture(e.pointerId); setDrag({ x: e.clientX, to: view.to }) } }}
        onPointerMove={(e) => { if (drag) view.turn(drag.to - ((e.clientX - drag.x) / e.currentTarget.clientWidth) * 220) }}
        onPointerUp={() => setDrag(null)} onPointerCancel={() => setDrag(null)}
      >
        <img src={carPicture(car, angle)} alt={`${carName(car)} in ${car.colour.toLowerCase()}, ${angle} view`} width="1200" height="750" fetchPriority="high" />
        {wanted && (
          <div className="viewer-3d" data-shown={ready} aria-hidden="true">
            <Suspense fallback={null}><Showroom file={car.file} view={view} still={still} onReady={onReady} onFail={onFail} /></Suspense>
          </div>
        )}
      </div>
      <div className="viewer-controls">
        <div role="group" aria-label="Angle">
          {angles.map((a) => <button key={a} type="button" aria-pressed={ready ? undefined : angle === a} onClick={() => show(a)}>{label[a]}</button>)}
        </div>
        {ready ? (
          <div role="group" aria-label="Turn the car">
            <button type="button" onClick={() => view.turn(view.to + 30)}>Turn left</button>
            <button type="button" onClick={() => view.turn(view.to - 30)}>Turn right</button>
          </div>
        ) : <button type="button" className="button small" disabled={wanted} onClick={start}>{wanted ? 'Getting the 3D car' : 'View in 3D'}</button>}
        <p role="status">{problem ? 'The 3D car can’t be shown on this device, so here are the pictures.' : ready ? 'Drag sideways to turn the car.' : ''}</p>
      </div>
    </div>
  )
}

const pad = (n: number) => String(n).padStart(2, '0')
const tomorrow = () => {
  const d = new Date()
  d.setDate(d.getDate() + 1)
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
}
const bookingFields = (): FieldInfo[] => [
  nameField, emailField,
  {
    name: 'date', label: 'Preferred date', type: 'date', min: tomorrow(),
    check: (v) => (!v ? 'Choose a date' : v < tomorrow() ? 'Choose a date from tomorrow onwards' : undefined),
  },
  { name: 'time', label: 'Preferred time', type: 'select', options: ['9:00 am', '11:00 am', '1:00 pm', '3:00 pm', '5:00 pm'], check: needed('Choose a time') },
]

export default function CarDetails() {
  const { slug } = useParams()
  const car = cars.find((c) => c.slug === slug)
  useTitle(car ? carName(car) : 'Car not found')
  const [fields] = useState(bookingFields)
  if (!car) {
    return (
      <main id="content" tabIndex={-1} className="plain">
        <h1><Rise>That car isn’t here.</Rise></h1>
        <p>The address may be mistyped, or the car may have left the list.</p>
        <Link className="button" to="/cars">See all cars</Link>
      </main>
    )
  }
  const specs = [
    ['Year', car.year], ['Mileage', formatMiles(car.miles)], ['Fuel', car.fuel], ['Body type', car.body], ['Colour', car.colour],
    ['Power', `${car.power} hp`], ['0 to 60 mph', `${car.sixty} seconds`], [car.fuel === 'Electric' ? 'Range' : 'Economy', car.goes], ['Driven wheels', car.drive], ['Seats', car.seats],
  ]
  return (
    <main id="content" tabIndex={-1} className="page details" key={car.slug}>
      <Viewer car={car} />
      <div className="details-top">
        <div>
          <h1><Rise>{carName(car)}</Rise></h1>
          <p className="about-car">{car.about}</p>
        </div>
        <div className="deal">
          <p className="price">{formatPrice(car.price)}</p>
          <a className="button" href="#book">Book a test drive</a>
          <SaveButton car={car} label />
        </div>
      </div>
      <section aria-labelledby="specs">
        <h2 id="specs"><Rise>Specifications</Rise></h2>
        <dl className="specs">{specs.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
      </section>
      <section className="split" id="book" aria-labelledby="book-title">
        <div>
          <h2 id="book-title"><Rise>Book a test drive</Rise></h2>
          <p>Pick a day and a time for the {car.model}.</p>
        </div>
        <CheckedForm fields={fields} button="Check my booking" />
      </section>
    </main>
  )
}
