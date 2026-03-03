import { beforeEach, describe, expect, it } from 'vitest'
import { matchPatientToProvider, scoreProvider } from '../services/matchingEngine'
import { loadProviders, resetProviders, saveProvider } from '../services/providerStore'
import type { PatientRequest } from '../types/matching'

const makeRequest = (overrides: Partial<PatientRequest> = {}): PatientRequest => ({
  id: 'test-request',
  insurancePlan: 'Apex PPO',
  zipCode: '60647',
  maxDistanceMiles: 25,
  ageGroup: 'adult',
  conditionCategory: 'hip_knee',
  conditionDetail: 'acl_tear',
  intent: 'treatment',
  carePath: 'surgical',
  urgencyDays: 2,
  ...overrides,
})

describe('matchingEngine', () => {
  beforeEach(() => {
    localStorage.clear()
  })

  it('prefers specialist over generalist even when specialist is a day later', () => {
    const providers = resetProviders()
    const result = matchPatientToProvider(makeRequest(), providers)

    expect(result.primaryMatch?.provider.id).toBe('dr-amy-chen')
    expect(result.alternatives.some((match) => match.provider.id === 'dr-paul-yates')).toBe(true)
  })

  it('excludes providers that do not treat the requested condition when intent is treatment', () => {
    const providers = resetProviders()
    const result = matchPatientToProvider(
      makeRequest({
        insurancePlan: 'Blue Horizon HMO',
        conditionDetail: 'acl_tear',
        carePath: 'either',
      }),
      providers,
    )

    expect(result.primaryMatch?.provider.id).not.toBe('dr-noah-kent')
    expect(result.alternatives.some((match) => match.provider.id === 'dr-noah-kent')).toBe(false)
  })

  it('distinguishes diagnosis routing from treatment routing', () => {
    const providers = resetProviders()

    const diagnosisResult = matchPatientToProvider(
      makeRequest({
        insurancePlan: 'Blue Horizon HMO',
        intent: 'diagnosis',
        carePath: 'either',
        conditionDetail: 'acl_tear',
      }),
      providers,
    )

    const treatmentResult = matchPatientToProvider(
      makeRequest({
        insurancePlan: 'Blue Horizon HMO',
        intent: 'treatment',
        carePath: 'either',
        conditionDetail: 'acl_tear',
      }),
      providers,
    )

    expect(diagnosisResult.primaryMatch?.provider.id).toBe('dr-noah-kent')
    expect(treatmentResult.primaryMatch?.provider.id).not.toBe('dr-noah-kent')
  })

  it('applies quality penalty only for surgical care path scoring', () => {
    const providers = resetProviders()
    const provider = providers.find((candidate) => candidate.id === 'dr-paul-yates')

    if (!provider) {
      throw new Error('Expected provider not found')
    }

    const nonSurgical = scoreProvider(
      provider,
      makeRequest({
        conditionDetail: 'joint_pain_without_imaging',
        conditionCategory: 'non_surgical_pain',
        carePath: 'non_surgical',
        intent: 'treatment',
      }),
    )

    const surgical = scoreProvider(
      provider,
      makeRequest({
        conditionDetail: 'joint_pain_without_imaging',
        conditionCategory: 'non_surgical_pain',
        carePath: 'surgical',
        intent: 'treatment',
      }),
    )

    expect(nonSurgical?.score.qualityScore).toBe(10)
    expect((surgical?.score.qualityScore ?? 0) < 10).toBe(true)
  })

  it('returns manual triage when no provider satisfies hard constraints', () => {
    const providers = resetProviders()
    const result = matchPatientToProvider(
      makeRequest({
        insurancePlan: 'Metro Choice EPO',
        ageGroup: 'pediatric',
        conditionCategory: 'spine',
        conditionDetail: 'cervical_myelopathy',
        carePath: 'surgical',
      }),
      providers,
    )

    expect(result.primaryMatch).toBeNull()
    expect(result.requiresManualTriage).toBe(true)
  })

  it('updates patient matching after provider profile edits', () => {
    const providers = resetProviders()
    const baseline = matchPatientToProvider(makeRequest(), providers)

    expect(baseline.primaryMatch?.provider.id).toBe('dr-amy-chen')

    const drAmy = providers.find((provider) => provider.id === 'dr-amy-chen')
    if (!drAmy) {
      throw new Error('Expected provider not found')
    }

    saveProvider({
      ...drAmy,
      conditions: {
        ...drAmy.conditions,
        acl_tear: { diagnoseLevel: 'foremost', treatLevel: 'none' },
      },
    })

    const afterEdit = matchPatientToProvider(makeRequest(), loadProviders())
    expect(afterEdit.primaryMatch?.provider.id).not.toBe('dr-amy-chen')
  })
})
