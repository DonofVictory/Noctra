import { useEffect } from 'react'
import { site } from '../config/site'

/** The text on the browser tab. */
export function useTitle(title?: string) {
  useEffect(() => { document.title = title ? `${title} | ${site.name}` : site.name }, [title])
}
