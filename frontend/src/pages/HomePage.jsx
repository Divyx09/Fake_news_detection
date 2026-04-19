import { Link } from 'react-router-dom'
import SiteHeader from '../components/SiteHeader'
import SiteFooter from '../components/SiteFooter'

export default function HomePage() {
  return (
    <main className="home-page">
      <SiteHeader />

      <section id="get-started" className="landing-section">
        <article className="landing-copy">
          <p className="eyebrow">Get Started With Factify</p>
          <h1>Professional fake news detection for modern teams.</h1>
          <p className="hero-copy">
            Verify articles and social posts with a clean workflow: authenticate users, run AI-based predictions,
            track usage history, and monitor analytics in one place.
          </p>

          <div className="hero-actions">
            <Link to="/signup" className="primary-btn">Get Started</Link>
            <Link to="/login" className="secondary-btn">View Dashboard</Link>
          </div>

          <ul className="trust-list">
            <li>
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3 4 6v6c0 5 3.4 9.6 8 11 4.6-1.4 8-6 8-11V6l-8-3Zm3.4 7.9-4.1 4.1-2.7-2.6 1.4-1.4 1.3 1.3 2.7-2.8 1.4 1.4Z"/></svg>
              Secure authentication and protected APIs
            </li>
            <li>
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 4h16v12H6l-2 2V4Zm3 4h10v2H7V8Zm0 4h7v2H7v-2Z"/></svg>
              Search history stored per user in MongoDB
            </li>
            <li>
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 19h18v2H3v-2Zm2-3h3V8H5v8Zm5 0h3V4h-3v12Zm5 0h3v-6h-3v6Z"/></svg>
              Analytics insights with clear charts
            </li>
          </ul>
        </article>

        <aside className="landing-media">
          <img
            src="https://images.unsplash.com/photo-1495020689067-958852a7765e?auto=format&fit=crop&w=1100&q=80"
            alt="Person reviewing news on a laptop"
          />
          <div className="media-caption">
            <strong>AI-assisted fact screening</strong>
            <span>Designed for journalists, researchers, and verification teams.</span>
          </div>
        </aside>
      </section>

      <section id="features" className="feature-section">
        <header>
          <p className="eyebrow">Feature Highlights</p>
          <h2>Everything needed to validate content at scale.</h2>
        </header>

        <div className="feature-grid">
          <article className="feature-card">
            <div className="feature-icon" aria-hidden="true">
              <svg viewBox="0 0 24 24"><path d="M19 3H5a2 2 0 0 0-2 2v14l4-3h12a2 2 0 0 0 2-2V5a2 2 0 0 0-2-2Zm-2 8H7V9h10v2Zm0-4H7V5h10v2Z"/></svg>
            </div>
            <h3>Claim Analysis</h3>
            <p>Submit long-form news text and classify it with confidence score and rationale.</p>
          </article>

          <article className="feature-card">
            <div className="feature-icon" aria-hidden="true">
              <svg viewBox="0 0 24 24"><path d="M7 3h10v2H7V3Zm10 4H7a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2Zm-1 10H8v-2h8v2Zm0-4H8v-2h8v2Z"/></svg>
            </div>
            <h3>User Search History</h3>
            <p>All predictions are stored and displayed in a readable timeline for each account.</p>
          </article>

          <article className="feature-card">
            <div className="feature-icon" aria-hidden="true">
              <svg viewBox="0 0 24 24"><path d="M3 13h4v8H3v-8Zm7-6h4v14h-4V7Zm7 3h4v11h-4V10Z"/></svg>
            </div>
            <h3>Dashboard Analytics</h3>
            <p>Track usage volume, fake-vs-real ratio, and credits remaining in one command center.</p>
          </article>
        </div>

        <div className="feature-image-row">
          <img
            src="https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?auto=format&fit=crop&w=900&q=80"
            alt="Team reviewing reports and charts"
          />
          <img
            src="https://images.unsplash.com/photo-1581090700227-1e8e8f3116f7?auto=format&fit=crop&w=900&q=80"
            alt="Analyst working on media verification"
          />
        </div>
      </section>

      <SiteFooter />
    </main>
  )
}
