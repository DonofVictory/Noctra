import { Rise } from '../components/Rise'
import { Link } from 'react-router'
import { useTitle } from '../lib/useTitle'

export default function NotFound() {
  useTitle('Page not found')
  return (
    <main id="content" tabIndex={-1} className="plain">
      <h1><Rise>This road ends here.</Rise></h1>
      <p>There’s no page at this address. The cars are still in the showroom.</p>
      <Link className="button" to="/cars">Browse cars</Link>
    </main>
  )
}
