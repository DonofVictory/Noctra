type Values = Record<string, string>

export interface FieldInfo {
  name: string
  label: string
  type?: 'text' | 'email' | 'date' | 'textarea' | 'select'
  options?: string[]
  /** Small help line under the label. */
  hint?: string
  numeric?: boolean
  autoComplete?: string
  min?: string
  wide?: boolean
  /** Returns a plain-words message, or nothing if the answer is fine. */
  check: (value: string, all: Values) => string | undefined
}

/** Reads "24,000" or "$18,500" as a number. Anything else is NaN. */
export const number = (v: string) => (/^\$?\s*\d[\d,\s]*(\.\d+)?$/.test(v) ? Number(v.replace(/[^\d.]/g, '')) : NaN)
export const needed = (message: string) => (v: string) => (v ? undefined : message)

export const nameField: FieldInfo = { name: 'name', label: 'Your name', autoComplete: 'name', check: needed('Enter your name') }
export const emailField: FieldInfo = {
  name: 'email', label: 'Email', type: 'email', autoComplete: 'email',
  check: (v) => (!v ? 'Enter your email address' : /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v) ? undefined : 'Enter a full email address, like name@example.com'),
}
