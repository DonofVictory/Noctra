import { Rise } from '../components/Rise'
import { credits } from '../config/site'
import { useTitle } from '../lib/useTitle'

export default function Credits() {
  useTitle('3D model credits')
  return (
    <main id="content" tabIndex={-1} className="page reading">
      <h1><Rise>3D model credits</Rise></h1>
      <p className="lead">{credits.intro}</p>
      {credits.models.map((m) => (
        <section key={m.title}>
          <h2><Rise>{m.title}</Rise></h2>
          <p>{m.by}</p>
          <p><a href={m.source}>See the original</a>. Licence: <a href={m.licence}>{m.licenceName}</a>.</p>
          <p>What we changed: {m.changes}</p>
        </section>
      ))}
      <section><h2><Rise>Everything else</Rise></h2><p>{credits.rest}</p></section>
    </main>
  )
}
