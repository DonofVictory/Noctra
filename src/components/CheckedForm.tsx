import { useEffect, useId, useRef, useState } from 'react'
import type { FieldInfo } from '../lib/formChecks'

/**
 * A form that checks what was typed and then says nothing was sent.
 * Nothing is sent or stored. The answers only live in this page until it closes.
 */
export function CheckedForm({ fields, button }: { fields: FieldInfo[]; button: string }) {
  const id = useId()
  const form = useRef<HTMLFormElement>(null)
  const result = useRef<HTMLDivElement>(null)
  const [values, setValues] = useState<Record<string, string>>(() => Object.fromEntries(fields.map((f) => [f.name, ''])))
  const [errors, setErrors] = useState<Record<string, string | undefined>>({})
  const [done, setDone] = useState(false)
  useEffect(() => { if (done) result.current?.focus() }, [done])

  const checkOne = (f: FieldInfo, all: Record<string, string>) => f.check((all[f.name] ?? '').trim(), all)
  const change = (f: FieldInfo, value: string) => {
    const all = { ...values, [f.name]: value }
    setValues(all)
    // Once a mistake is showing, clear it as soon as it's fixed.
    if (errors[f.name]) setErrors({ ...errors, [f.name]: checkOne(f, all) })
  }
  const submit = (e: React.SyntheticEvent) => {
    e.preventDefault()
    const found = Object.fromEntries(fields.map((f) => [f.name, checkOne(f, values)]))
    setErrors(found)
    const first = fields.find((f) => found[f.name])
    if (first) form.current?.querySelector<HTMLElement>(`[name="${first.name}"]`)?.focus()
    else setDone(true)
  }

  if (done) {
    return (
      <div className="form-result" ref={result} tabIndex={-1} role="status">
        <h3>All good, but nothing was sent.</h3>
        <p>Your answers passed every check and haven’t left this page. Sending isn’t connected yet, so nobody will get in touch.</p>
        <button type="button" className="button quiet" onClick={() => setDone(false)}>Back to the form</button>
      </div>
    )
  }
  const mistakes = Object.values(errors).filter(Boolean).length
  return (
    <form className="form" ref={form} onSubmit={submit} noValidate>
      {fields.map((f) => {
        const error = errors[f.name]
        const own = `${id}-${f.name}`
        const shared = {
          id: own, name: f.name, value: values[f.name], 'aria-invalid': error ? true : undefined,
          'aria-describedby': [f.hint && `${own}-hint`, error && `${own}-error`].filter(Boolean).join(' ') || undefined,
          onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => change(f, e.target.value),
        }
        return (
          <div className="field" key={f.name} data-wide={f.wide}>
            <label htmlFor={own}>{f.label}{f.hint && <span className="hint" id={`${own}-hint`}> {f.hint}</span>}</label>
            {f.type === 'select' ? (
              <select {...shared}><option value="">Choose one</option>{f.options!.map((o) => <option key={o}>{o}</option>)}</select>
            ) : f.type === 'textarea' ? <textarea rows={5} {...shared} /> : (
              <input type={f.type ?? 'text'} inputMode={f.numeric ? 'numeric' : undefined} autoComplete={f.autoComplete ?? 'off'} min={f.min} {...shared} />
            )}
            {error && <span className="error" id={`${own}-error`}>{error}</span>}
          </div>
        )
      })}
      <div className="form-end">
        <button className="button" type="submit">{button}</button>
        <p aria-live="polite">{mistakes > 0 ? (mistakes === 1 ? 'One answer needs another look.' : `${mistakes} answers need another look.`) : 'This checks your answers. Nothing is sent or stored.'}</p>
      </div>
    </form>
  )
}
