import { Link } from 'react-router'
import { footer, site } from '../config/site'

export function Footer() {
  const { name, url } = site.builder
  return (
    <footer className="footer">
      <div className="footer-top">
        <p className="footer-line">{footer.line}</p>
        {footer.columns.map((column) => (
          <nav key={column.title} aria-label={column.title}>
            <h2>{column.title}</h2>
            <ul>{column.links.map(([label, to]) => <li key={to}><Link to={to}>{label}</Link></li>)}</ul>
          </nav>
        ))}
      </div>
      <p className="footer-name" aria-hidden="true">{site.name}</p>
      <div className="footer-end">
        <p>Built by {url ? <a href={url}>{name}</a> : <strong>{name}</strong>}</p>
        <p>{footer.small}</p>
        <a href="#content" onClick={(e) => { e.preventDefault(); window.scrollTo(0, 0); document.getElementById('content')?.focus({ preventScroll: true }) }}>Back to top</a>
      </div>
    </footer>
  )
}
