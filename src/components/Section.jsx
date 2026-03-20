function Section({ id, eyebrow, title, description, className = '', children }) {
  return (
    <section id={id} className={`section ${className}`.trim()}>
      <p className="eyebrow">{eyebrow}</p>
      <h2>{title}</h2>
      <p className="section-description">{description}</p>
      {children}
    </section>
  )
}

export default Section