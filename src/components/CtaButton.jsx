function CtaButton({ href, label, external = false }) {
  const rel = external ? 'noreferrer' : undefined
  const target = external ? '_blank' : undefined

  return (
    <a className="cta-btn" href={href} rel={rel} target={target}>
      {label}
    </a>
  )
}

export default CtaButton