import { Rise } from '../components/Rise'
import { useState } from 'react'
import { useSearchParams } from 'react-router'
import { cars, formatPrice, type Car } from '../config/cars'
import { CarList } from '../components/CarBits'
import { useTitle } from '../lib/useTitle'

const unique = (list: string[]) => [...new Set(list)].sort()
const makes = unique(cars.map((c) => c.make))
const fuels = unique(cars.map((c) => c.fuel))
const bodies = unique(cars.map((c) => c.body))
const years = [...new Set(cars.map((c) => c.year))].sort((a, b) => b - a)
const prices = [25000, 50000, 75000, 100000, 150000]
const sorts: Record<string, [string, (a: Car, b: Car) => number]> = {
  '': ['Price, low to high', (a, b) => a.price - b.price],
  'price-down': ['Price, high to low', (a, b) => b.price - a.price],
  newest: ['Newest first', (a, b) => b.year - a.year || a.price - b.price],
  miles: ['Fewest miles', (a, b) => a.miles - b.miles],
}
const filters = ['q', 'make', 'price', 'year', 'fuel', 'body'] as const

export default function Cars() {
  useTitle('Cars for sale')
  const [params, setParams] = useSearchParams()
  const [open, setOpen] = useState(false)
  const [typed, setTyped] = useState(params.get('q') ?? '') // kept here too, so fast typing never loses a letter
  const get = (key: string) => params.get(key) ?? ''
  // The choices live in the page address, so Back and shared links keep them.
  const set = (key: string, value: string) => setParams(() => {
    const next = new URLSearchParams(window.location.search) // always the newest address, even after two quick changes
    if (value) next.set(key, value)
    else next.delete(key)
    return next
  }, { replace: true })
  const clear = () => { setTyped(''); setParams((old) => {
    const next = new URLSearchParams()
    const sort = old.get('sort')
    if (sort) next.set('sort', sort)
    return next
  }, { replace: true }) }

  const words = get('q').toLowerCase().split(/\s+/).filter(Boolean)
  const found = cars.filter((c) =>
    words.every((w) => `${c.make} ${c.model}`.toLowerCase().includes(w))
    && (!get('make') || c.make === get('make'))
    && (!get('fuel') || c.fuel === get('fuel'))
    && (!get('body') || c.body === get('body'))
    && (!Number(get('price')) || c.price <= Number(get('price')))
    && (!Number(get('year')) || c.year >= Number(get('year'))),
  ).sort((sorts[get('sort')] ?? sorts[''])[1])
  const active = filters.filter((f) => get(f)).length
  const hidden = active - (get('q') ? 1 : 0)

  const pick = (key: string, label: string, any: string, options: [string, string][]) => (
    <label className="pick"><span>{label}</span>
      <select value={get(key)} onChange={(e) => set(key, e.target.value)}>
        <option value="">{any}</option>
        {options.map(([v, text]) => <option key={v} value={v}>{text}</option>)}
      </select>
    </label>
  )
  const same = (list: string[]) => list.map((x): [string, string] => [x, x])

  return (
    <main id="content" tabIndex={-1} className="page">
      <h1><Rise>Cars for sale</Rise></h1>
      <div className="market">
        <search className="finder" data-open={open}>
          <label className="pick"><span>Search by make or model</span>
            <input type="search" value={typed} onChange={(e) => { setTyped(e.target.value); set('q', e.target.value) }} />
          </label>
          <button type="button" className="button quiet more" aria-expanded={open} aria-controls="filters" onClick={() => setOpen(!open)}>
            {open ? 'Hide filters' : 'Filters'}{hidden > 0 && ` (${hidden})`}
          </button>
          <div className="filters" id="filters">
            {pick('price', 'Price up to', 'Any price', prices.map((p) => [String(p), formatPrice(p)]))}
            {pick('make', 'Make', 'All makes', same(makes))}
            {pick('year', 'Year from', 'Any year', years.map((y) => [String(y), String(y)]))}
            {pick('fuel', 'Fuel', 'Any fuel', same(fuels))}
            {pick('body', 'Body type', 'Any body type', same(bodies))}
            <button type="button" className="button quiet" disabled={!active} onClick={clear}>Clear filters</button>
          </div>
        </search>
        <section aria-label="Results">
          <div className="results-bar">
            <p role="status">{found.length === 1 ? '1 car' : `${found.length} cars`}</p>
            <label className="pick inline"><span>Sort by</span>
              <select value={get('sort')} onChange={(e) => set('sort', e.target.value)}>
                {Object.entries(sorts).map(([v, [text]]) => <option key={v} value={v}>{text}</option>)}
              </select>
            </label>
          </div>
          {found.length ? <CarList cars={found} /> : (
            <div className="empty">
              <h2><Rise>No cars match all of that.</Rise></h2>
              <p>Try a higher price, or clear everything to see all {cars.length} cars.</p>
              <button type="button" className="button" onClick={clear}>Show all cars</button>
            </div>
          )}
        </section>
      </div>
    </main>
  )
}
