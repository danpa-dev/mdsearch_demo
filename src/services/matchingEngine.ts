import { conditionByKey, fitLevelLabel, fitLevelScore, getConditionLabel } from '../data/referenceData'
import type {
  CarePath,
  MatchResult,
  PatientIntent,
  PatientRequest,
  ProviderConditionProfile,
  ProviderProfile,
  ProviderScoreBreakdown,
  RankedProviderMatch,
} from '../types/matching'
import { estimateDistanceMiles } from '../utils/distanceMock'

const WEIGHTS = {
  expertise: 45,
  intent: 15,
  carePath: 15,
  quality: 10,
  availability: 8,
  distance: 7,
}

const TRIAGE_THRESHOLD = 52

const capacityPenaltyByLevel: Record<ProviderProfile['capacityLevel'], number> = {
  open: 0,
  limited: 3,
  full: 7,
}

const getConditionProfile = (provider: ProviderProfile, conditionKey: string): ProviderConditionProfile =>
  provider.conditions[conditionKey] ?? { diagnoseLevel: 'none', treatLevel: 'none' }

const intentLevel = (intent: PatientIntent, conditionProfile: ProviderConditionProfile): number =>
  intent === 'diagnosis' ? fitLevelScore[conditionProfile.diagnoseLevel] : fitLevelScore[conditionProfile.treatLevel]

const expertiseLevel = (conditionProfile: ProviderConditionProfile): number =>
  Math.max(fitLevelScore[conditionProfile.diagnoseLevel], fitLevelScore[conditionProfile.treatLevel])

const carePathFit = (carePath: CarePath, provider: ProviderProfile): number => {
  if (carePath === 'either') {
    return 1
  }

  if (carePath === 'surgical') {
    return provider.careCapabilities.includes('surgical') ? 1 : 0
  }

  return provider.careCapabilities.includes('non_surgical') ? 1 : 0
}

const qualityFit = (provider: ProviderProfile, carePath: CarePath): number => {
  if (carePath !== 'surgical') {
    return 1
  }

  const complicationPenalty = provider.qualitySignals.surgicalComplicationIndex
  const conversionBonus = Math.min(provider.qualitySignals.surgeryConversionRate, 0.5)
  return Math.max(0, Math.min(1, 1 - complicationPenalty + conversionBonus * 0.2))
}

const availabilityFit = (provider: ProviderProfile, urgencyDays: number): number => {
  if (urgencyDays <= 0) {
    return 0.4
  }

  if (provider.nextAvailableDays <= urgencyDays) {
    const overPerformance = Math.max(0, urgencyDays - provider.nextAvailableDays)
    return Math.min(1, 0.8 + overPerformance * 0.05)
  }

  const lateness = provider.nextAvailableDays - urgencyDays
  return Math.max(0, 0.8 - lateness * 0.08)
}

const distanceFit = (distanceMiles: number, maxDistanceMiles: number): number => {
  if (distanceMiles <= maxDistanceMiles) {
    return Math.max(0, 1 - distanceMiles / (maxDistanceMiles * 1.5))
  }

  return Math.max(0, 0.5 - (distanceMiles - maxDistanceMiles) / maxDistanceMiles)
}

const appliesGeneralistPenalty = (provider: ProviderProfile, request: PatientRequest): boolean => {
  const isGeneralist = provider.subspecialty.toLowerCase().includes('general')
  if (!isGeneralist || request.carePath !== 'surgical') {
    return false
  }

  const complexity = conditionByKey[request.conditionDetail]?.complexity
  return complexity === 'high'
}

const createReasons = (
  provider: ProviderProfile,
  request: PatientRequest,
  score: ProviderScoreBreakdown,
  conditionProfile: ProviderConditionProfile,
): string[] => {
  const reasons: string[] = []
  const requestedLevel = request.intent === 'diagnosis' ? conditionProfile.diagnoseLevel : conditionProfile.treatLevel

  reasons.push(`${fitLevelLabel[requestedLevel]} for ${getConditionLabel(request.conditionDetail)} (${request.intent} fit).`)

  if (request.carePath === 'surgical' && provider.careCapabilities.includes('surgical')) {
    reasons.push('Supports surgical pathway for this case.')
  }

  if (request.carePath === 'non_surgical' && provider.careCapabilities.includes('non_surgical')) {
    reasons.push('Strong non-surgical care path alignment.')
  }

  reasons.push(`Approx. ${score.distanceMiles.toFixed(1)} miles away, next opening in ${provider.nextAvailableDays} day(s).`)

  if (provider.governance.approvalStatus === 'approved') {
    reasons.push(`Designation approved via ${provider.governance.designationSource.replace('_', '-')} governance.`)
  }

  return reasons
}

const canSupportCarePath = (provider: ProviderProfile, carePath: CarePath): boolean => {
  if (carePath === 'either') {
    return true
  }

  if (carePath === 'surgical') {
    return provider.careCapabilities.includes('surgical')
  }

  return provider.careCapabilities.includes('non_surgical')
}

export const scoreProvider = (provider: ProviderProfile, request: PatientRequest): RankedProviderMatch | null => {
  if (!provider.acceptedInsurances.includes(request.insurancePlan)) {
    return null
  }

  if (!provider.ageGroups.includes(request.ageGroup)) {
    return null
  }

  if (provider.exclusions.includes(request.conditionDetail)) {
    return null
  }

  if (!canSupportCarePath(provider, request.carePath)) {
    return null
  }

  const conditionProfile = getConditionProfile(provider, request.conditionDetail)
  if (conditionProfile.diagnoseLevel === 'none' && conditionProfile.treatLevel === 'none') {
    return null
  }

  const requestedIntentLevel =
    request.intent === 'diagnosis' ? conditionProfile.diagnoseLevel : conditionProfile.treatLevel
  if (requestedIntentLevel === 'none') {
    return null
  }

  const distanceMiles = estimateDistanceMiles(request.zipCode, provider.locationZip)
  const expertiseScore = expertiseLevel(conditionProfile) * WEIGHTS.expertise
  const intentScore = intentLevel(request.intent, conditionProfile) * WEIGHTS.intent
  const carePathScore = carePathFit(request.carePath, provider) * WEIGHTS.carePath
  const qualityScore = qualityFit(provider, request.carePath) * WEIGHTS.quality
  const availabilityScore = availabilityFit(provider, request.urgencyDays) * WEIGHTS.availability
  const distanceScore = distanceFit(distanceMiles, request.maxDistanceMiles) * WEIGHTS.distance

  let penalties = capacityPenaltyByLevel[provider.capacityLevel]

  if (appliesGeneralistPenalty(provider, request)) {
    penalties += 9
  }

  const totalScore = expertiseScore + intentScore + carePathScore + qualityScore + availabilityScore + distanceScore - penalties

  const score: ProviderScoreBreakdown = {
    totalScore,
    expertiseScore,
    intentScore,
    carePathScore,
    qualityScore,
    availabilityScore,
    distanceScore,
    penalties,
    distanceMiles,
  }

  return {
    provider,
    score,
    reasons: createReasons(provider, request, score, conditionProfile),
  }
}

export const matchPatientToProvider = (request: PatientRequest, providers: ProviderProfile[]): MatchResult => {
  const scored = providers
    .map((provider) => scoreProvider(provider, request))
    .filter((match): match is RankedProviderMatch => match !== null)
    .sort((a, b) => b.score.totalScore - a.score.totalScore)

  const primaryMatch = scored[0] ?? null

  return {
    request,
    primaryMatch,
    alternatives: scored.slice(1, 3),
    requiresManualTriage: !primaryMatch || primaryMatch.score.totalScore < TRIAGE_THRESHOLD,
  }
}

export const explainMatch = (result: MatchResult): string[] => {
  if (!result.primaryMatch) {
    return ['No provider met hard routing constraints; manual triage is recommended.']
  }

  const reasons = [...result.primaryMatch.reasons]

  if (result.requiresManualTriage) {
    reasons.push('Score below confidence threshold; route to triage coordinator for review.')
  } else {
    const confidence = result.primaryMatch.score.totalScore >= 74 ? 'High' : 'Medium'
    reasons.push(`${confidence} confidence based on expertise-first weighting.`)
  }

  return reasons
}
