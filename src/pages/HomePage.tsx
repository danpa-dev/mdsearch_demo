import { Link } from 'react-router-dom'

export function HomePage() {
  return (
    <main className="page stack">
      <header className="hero panel">
        <p className="eyebrow">Routing MVP</p>
        <h1>Refer the right patient to the right doctor</h1>
        <p>
          This prototype prioritizes expertise fit and care-path alignment over small differences in geography or
          availability.
        </p>
      </header>

      <section className="card-grid">
        <article className="panel card">
          <h2>Patient journey</h2>
          <p>Enter insurance, location, and condition details to receive one best-match recommendation.</p>
          <Link className="primary-button link-button" to="/find-care">
            Start patient flow
          </Link>
        </article>

        <article className="panel card">
          <h2>Doctor/Admin journey</h2>
          <p>Edit provider categories and see matching behavior update immediately in the patient flow.</p>
          <Link className="primary-button link-button" to="/provider-admin">
            Open provider admin
          </Link>
        </article>
      </section>
    </main>
  )
}
