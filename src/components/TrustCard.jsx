function TrustCard({ icon, title, text }) {
  return (
    <article className="trust-card">
      <span className="trust-icon" aria-hidden="true">
        {icon}
      </span>
      <h3>{title}</h3>
      <p>{text}</p>
    </article>
  )
}

export default TrustCard