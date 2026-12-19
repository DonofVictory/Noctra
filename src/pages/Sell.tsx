import { Rise } from '../components/Rise'
import { CheckedForm } from '../components/CheckedForm'
import { sell } from '../config/site'
import { emailField, nameField, needed, number, type FieldInfo } from '../lib/formChecks'
import { useTitle } from '../lib/useTitle'

const newest = new Date().getFullYear() + 1
const fields: FieldInfo[] = [
  { name: 'make', label: 'Make', check: needed('Enter the make, like Aurel') },
  { name: 'model', label: 'Model', check: needed('Enter the model, like Meridian') },
  {
    name: 'year', label: 'Year', numeric: true,
    check: (v) => (!/^\d{4}$/.test(v) ? 'Enter the year as four digits, like 2021' : Number(v) < 1900 || Number(v) > newest ? `Enter a year between 1900 and ${newest}` : undefined),
  },
  {
    name: 'miles', label: 'Mileage', numeric: true,
    check: (v) => { const n = number(v); return Number.isNaN(n) ? 'Enter the mileage in numbers, like 24,000' : n > 999999 ? 'Enter a mileage below 1,000,000' : undefined },
  },
  { name: 'fuel', label: 'Fuel', type: 'select', options: ['Petrol', 'Diesel', 'Hybrid', 'Electric'], check: needed('Choose a fuel') },
  { name: 'condition', label: 'Condition', type: 'select', options: ['Like new', 'Good', 'Some wear', 'Needs work'], check: needed('Choose the condition') },
  {
    name: 'price', label: 'Asking price', hint: 'in US dollars', numeric: true, wide: true,
    check: (v) => { const n = number(v); return Number.isNaN(n) ? 'Enter a price in numbers, like 18,500' : n < 1 ? 'Enter a price above $0' : undefined },
  },
  nameField, emailField,
]

export default function Sell() {
  useTitle('Sell your car')
  return (
    <main id="content" tabIndex={-1} className="page">
      <div className="split">
        <div>
          <h1><Rise>{sell.title}</Rise></h1>
          <p className="lead">{sell.text}</p>
        </div>
        <CheckedForm fields={fields} button="Check my car" />
      </div>
    </main>
  )
}
