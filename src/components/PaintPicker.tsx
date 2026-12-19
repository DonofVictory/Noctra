import { useSyncExternalStore } from 'react'
import { paints } from '../config/paints'
import { paintStore } from '../lib/storyState'

export function PaintPicker() {
  const current = useSyncExternalStore(paintStore.subscribe, paintStore.get)
  return (
    <fieldset className="paints">
      <legend>Paint colour: <strong>{paints.find((p) => p.id === current)!.name}</strong></legend>
      {paints.map((p) => (
        <label key={p.id} style={{ '--swatch': p.swatch } as React.CSSProperties}>
          <input type="radio" name="paint" value={p.id} checked={p.id === current} onChange={() => paintStore.set(p.id)} />
          <span className="sr">{p.name}</span>
        </label>
      ))}
    </fieldset>
  )
}
