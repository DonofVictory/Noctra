import { useSyncExternalStore } from 'react'
import { cars } from '../config/cars'

// Saved cars stay in this visitor's own browser. Nothing is sent anywhere.
const KEY = 'noctra-saved-cars'
const known = new Set(cars.map((c) => c.slug))
const read = (): string[] => {
  try {
    const list: unknown = JSON.parse(localStorage.getItem(KEY) ?? '[]')
    return Array.isArray(list) ? [...new Set(list.filter((x): x is string => known.has(x as string)))] : []
  } catch { return [] }
}
const canStore = () => {
  try {
    localStorage.setItem(`${KEY}-test`, '1')
    localStorage.removeItem(`${KEY}-test`)
    return true
  } catch { return false }
}

let saved = read()
/** False when the browser blocks storage. The list then only lasts until the page is closed. */
export const storageWorks = canStore()
const listeners = new Set<() => void>()
const tell = () => listeners.forEach((l) => l())
// Keeps two open tabs in step.
window.addEventListener('storage', (e) => { if (e.key === KEY || e.key === null) { saved = read(); tell() } })

export function toggleSaved(slug: string) {
  saved = saved.includes(slug) ? saved.filter((s) => s !== slug) : [...saved, slug]
  try { localStorage.setItem(KEY, JSON.stringify(saved)) } catch { /* kept for this visit only */ }
  tell()
}
export const useSaved = () => useSyncExternalStore(
  (l) => { listeners.add(l); return () => { listeners.delete(l) } },
  () => saved,
)
