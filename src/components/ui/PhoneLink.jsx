import { clinic } from '../../content/clinic.js'

/** Shows the clinic's number, and only makes it dialable once a real one is set. */
export default function PhoneLink() {
  const { display, href } = clinic.phone

  if (!href) return <span>{display} (number to be added)</span>
  return <a href={href}>{display}</a>
}
