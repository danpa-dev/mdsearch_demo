export function MethodologyPage() {
  return (
    <main className="page stack">
      <header className="page-header">
        <h1>Matching Methodology</h1>
        <p>How this MVP routes the right patient to the right doctor.</p>
      </header>

      <section className="panel stack-sm">
        <h2>Core principle</h2>
        <p>
          This model uses just-enough diagnostic context and structured provider labels to favor expertise and care-path
          fit before convenience.
        </p>
      </section>

      <section className="panel stack-sm">
        <h2>Discrete provider categories</h2>
        <ul>
          <li>Foremost Expert</li>
          <li>Frequently Treats/Diagnoses</li>
          <li>Also Treats/Diagnoses</li>
          <li>Doesn't Treat/Diagnose</li>
        </ul>
        <p className="muted">Categories are maintained per condition, with separate diagnosis and treatment fields.</p>
      </section>

      <section className="panel stack-sm">
        <h2>Scoring weights</h2>
        <ul>
          <li>Expertise fit: 45%</li>
          <li>Intent fit (diagnose vs treat): 15%</li>
          <li>Care-path fit (surgical vs non-surgical): 15%</li>
          <li>Quality proxy (surgical complication signal): 10%</li>
          <li>Availability: 8%</li>
          <li>Distance: 7%</li>
        </ul>
      </section>

      <section className="panel stack-sm">
        <h2>Governance in MVP</h2>
        <p>
          Profiles include source and approval status so designations can be data-driven or leadership-approved rather
          than purely self-assigned.
        </p>
      </section>
    </main>
  )
}
