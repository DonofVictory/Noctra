import { Link } from 'react-router'
import { carName, carPicture, formatMiles, formatPrice, type Car } from '../config/cars'
import { toggleSaved, useSaved } from '../lib/savedCars'

export function SaveButton({ car, label = false }: { car: Car; label?: boolean }) {
  const on = useSaved().includes(car.slug)
  return (
    <button type="button" className={label ? 'save button quiet' : 'save'} aria-pressed={on} aria-label={`Save ${carName(car)}`} onClick={() => toggleSaved(car.slug)}>
      <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 3.5h12v17l-6-4.6-6 4.6z" /></svg>
      {label && (on ? 'Saved' : 'Save this car')}
    </button>
  )
}

export function CarList({ cars }: { cars: Car[] }) {
  return (
    <ul className="car-list">
      {cars.map((c, i) => (
        <li key={c.slug}>
          <Link to={`/cars/${c.slug}`}>
            <img src={carPicture(c)} alt="" width="1200" height="750" loading={i < 4 ? 'eager' : 'lazy'} />
            <strong>{carName(c)}</strong>
            <span className="price">{formatPrice(c.price)}</span>
            <span className="line">{c.year}, {c.fuel.toLowerCase()} {c.body === 'SUV' ? 'SUV' : c.body.toLowerCase()}, {formatMiles(c.miles)}</span>
          </Link>
          <SaveButton car={c} />
        </li>
      ))}
    </ul>
  )
}
