import { Rise } from '../components/Rise'
import { CheckedForm } from '../components/CheckedForm'
import { contact } from '../config/site'
import { emailField, nameField, type FieldInfo } from '../lib/formChecks'
import { useTitle } from '../lib/useTitle'

const fields: FieldInfo[] = [
  nameField, emailField,
  { name: 'message', label: 'Message', type: 'textarea', wide: true, check: (v) => (!v ? 'Write a message' : v.length < 10 ? 'Write a little more, at least 10 characters' : undefined) },
]

export default function Contact() {
  useTitle('Contact')
  return (
    <main id="content" tabIndex={-1} className="page">
      <div className="split">
        <div>
          <h1><Rise>{contact.title}</Rise></h1>
          <p className="lead">{contact.text}</p>
          <dl className="specs single">
            <div><dt>Address</dt><dd>{contact.address}</dd></div>
            <div><dt>Phone</dt><dd>{contact.phone}</dd></div>
            <div><dt>Email</dt><dd>{contact.email}</dd></div>
          </dl>
        </div>
        <CheckedForm fields={fields} button="Check my message" />
      </div>
    </main>
  )
}
