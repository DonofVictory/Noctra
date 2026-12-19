import { Rise } from '../components/Rise'
import { Link } from 'react-router'
import { cars } from '../config/cars'
import { CarList } from '../components/CarBits'
import { storageWorks, useSaved } from '../lib/savedCars'
import { useTitle } from '../lib/useTitle'

export default function Saved() {
  useTitle('Saved cars')
  const list = useSaved().map((s) => cars.find((c) => c.slug === s)!)
  return (
    <main id="content" tabIndex={-1} className="page">
      <h1><Rise>Saved cars</Rise></h1>
      {!storageWorks && <p className="notice">Your browser is blocking storage, so this list will be gone when you close the page.</p>}
      {list.length ? (
        <>
          <p className="lead">{list.length === 1 ? 'One car' : `${list.length} cars`}, kept in this browser only. Press the bookmark again to remove one.</p>
          <CarList cars={list} />
        </>
      ) : (
        <div className="empty">
          <h2><Rise>Nothing saved yet.</Rise></h2>
          <p>Press the bookmark on any car and it will wait for you here{storageWorks && ', even after you close the page'}.</p>
          <Link className="button" to="/cars">Browse cars</Link>
        </div>
      )}
    </main>
  )
}
