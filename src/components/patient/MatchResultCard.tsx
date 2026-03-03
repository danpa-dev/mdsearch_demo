import { useMemo, useState } from 'react'
import { getConditionLabel } from '../../data/referenceData'
import { explainMatch } from '../../services/matchingEngine'
import type { MatchResult } from '../../types/matching'

interface MatchResultCardProps {
  result: MatchResult | null
}

const confidenceLabel = (score: number): 'High' | 'Medium' | 'Low' => {
  if (score >= 74) {
    return 'High'
  }

  if (score >= 58) {
    return 'Medium'
  }

  return 'Low'
}

export function MatchResultCard({ result }: MatchResultCardProps) {
  const [showAlternatives, setShowAlternatives] = useState(false)

  const explanation = useMemo(() => (result ? explainMatch(result) : []), [result])

  if (!result) {
    return (
      <aside className="panel">
        <h2>Your recommendation will appear here</h2>
        <p className="muted">Submit the intake form to run the routing algorithm.</p>
      </aside>
    )
  }

  if (!result.primaryMatch) {
    return (
      <aside className="panel">
        <h2>Manual triage recommended</h2>
        <p className="muted">No provider met all routing constraints for this request.</p>
      </aside>
    )
  }

  const { provider, score } = result.primaryMatch

  return (
    <aside className="panel stack">
      <div className="result-heading">
        <span className="badge">Best Match</span>
        <span className={`confidence ${confidenceLabel(score.totalScore).toLowerCase()}`}>
          {confidenceLabel(score.totalScore)} confidence
        </span>
      </div>

      <div>
        <h2>{provider.name}</h2>
        <p className="muted">
          {provider.subspecialty} · {score.distanceMiles.toFixed(1)} miles · Next slot in {provider.nextAvailableDays}{' '}
          day(s)
        </p>
      </div>

      <div className="metrics-grid">
        <div>
          <span>Total match score</span>
          <strong>{score.totalScore.toFixed(1)}</strong>
        </div>
        <div>
          <span>Expertise signal</span>
          <strong>{score.expertiseScore.toFixed(1)}</strong>
        </div>
        <div>
          <span>Intent fit</span>
          <strong>{score.intentScore.toFixed(1)}</strong>
        </div>
      </div>

      <div>
        <h3>Why this provider</h3>
        <ul>
          {explanation.map((line) => (
            <li key={line}>{line}</li>
          ))}
        </ul>
      </div>

      <p className="muted">
        Requested concern: <strong>{getConditionLabel(result.request.conditionDetail)}</strong>
      </p>

      {result.alternatives.length > 0 && (
        <div className="stack-sm">
          <button className="secondary-button" onClick={() => setShowAlternatives((value) => !value)} type="button">
            {showAlternatives ? 'Hide alternatives' : 'Show up to 2 alternatives'}
          </button>
          {showAlternatives && (
            <ul className="alternatives-list">
              {result.alternatives.map((alternative) => (
                <li key={alternative.provider.id}>
                  <strong>{alternative.provider.name}</strong> · {alternative.provider.subspecialty} · Score{' '}
                  {alternative.score.totalScore.toFixed(1)}
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </aside>
  )
}
