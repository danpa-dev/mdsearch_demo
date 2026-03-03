import { useState } from 'react'
import { Link } from 'react-router-dom'
import { MatchResultCard } from '../components/patient/MatchResultCard'
import { PatientIntakeForm } from '../components/patient/PatientIntakeForm'
import { matchPatientToProvider } from '../services/matchingEngine'
import { loadProviders } from '../services/providerStore'
import type { MatchResult, PatientRequest, ProviderProfile } from '../types/matching'
import { estimateDistanceMiles } from '../utils/distanceMock'

const legacyTopMatch = (request: PatientRequest, providers: ProviderProfile[]): ProviderProfile | null => {
  const filtered = providers.filter(
    (provider) => provider.acceptedInsurances.includes(request.insurancePlan) && provider.ageGroups.includes(request.ageGroup),
  )

  if (filtered.length === 0) {
    return null
  }

  return filtered
    .map((provider) => {
      const distance = estimateDistanceMiles(request.zipCode, provider.locationZip)
      const availabilityGap = Math.max(0, provider.nextAvailableDays - request.urgencyDays)
      const score = 100 - distance * 3 - provider.nextAvailableDays * 6 - availabilityGap * 8
      return { provider, score }
    })
    .sort((a, b) => b.score - a.score)[0]?.provider
}

export function FindCarePage() {
  const [matchResult, setMatchResult] = useState<MatchResult | null>(null)
  const [legacyRecommendation, setLegacyRecommendation] = useState<string | null>(null)

  const providerCount = loadProviders().length

  const handleSubmit = (request: PatientRequest) => {
    const latestProviders = loadProviders()
    const result = matchPatientToProvider(request, latestProviders)
    const legacy = legacyTopMatch(request, latestProviders)

    setLegacyRecommendation(legacy ? legacy.name : null)
    setMatchResult(result)
  }

  return (
    <main className="page stack">
      <header className="page-header">
        <h1>Find Care</h1>
        <p>
          Match once to the best provider for the patient's specific pain point. <Link to="/provider-admin">Edit
          doctor profiles</Link> to see this journey adapt. Current provider pool: <strong>{providerCount}</strong>
          .
        </p>
      </header>

      <section className="split-layout">
        <PatientIntakeForm onSubmit={handleSubmit} />
        <MatchResultCard result={matchResult} />
      </section>

      {matchResult?.primaryMatch && (
        <section className="panel stack-sm">
          <h2>MVP comparison insight</h2>
          <p>
            Expertise-first recommendation: <strong>{matchResult.primaryMatch.provider.name}</strong>
          </p>
          <p>
            Legacy geo/availability-heavy pick: <strong>{legacyRecommendation ?? 'No match'}</strong>
          </p>
        </section>
      )}
    </main>
  )
}
