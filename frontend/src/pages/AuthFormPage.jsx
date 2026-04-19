export default function AuthFormPage({ title, subtitle, children, footer }) {
  return (
    <main className="auth-page">
      <section className="auth-card">
        <p className="eyebrow">Factify secure access</p>
        <h1>{title}</h1>
        <p className="auth-copy">{subtitle}</p>
        {children}
        {footer}
      </section>
    </main>
  )
}
