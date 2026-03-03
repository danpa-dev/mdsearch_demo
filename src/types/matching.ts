export type ConditionFitLevel = 'foremost' | 'frequent' | 'also' | 'none'

export type AgeGroup = 'adult' | 'pediatric'

export type PatientIntent = 'diagnosis' | 'treatment'

export type CarePath = 'non_surgical' | 'surgical' | 'either'

export type CapacityLevel = 'open' | 'limited' | 'full'

export type GovernanceSource = 'data_driven' | 'chair_approved' | 'self_reported'

export type GovernanceStatus = 'approved' | 'provisional' | 'needs_review'

export type CareCapability = 'diagnostic' | 'non_surgical' | 'surgical'

export interface ProviderConditionProfile {
  diagnoseLevel: ConditionFitLevel
  treatLevel: ConditionFitLevel
}

export interface ProviderGovernance {
  designationSource: GovernanceSource
  approvalStatus: GovernanceStatus
  lastReviewedAt: string
}

export interface ProviderQualitySignals {
  surgeryConversionRate: number
  surgicalComplicationIndex: number
}

export interface ProviderProfile {
  id: string
  name: string
  title: string
  subspecialty: string
  locationZip: string
  acceptedInsurances: string[]
  ageGroups: AgeGroup[]
  nextAvailableDays: number
  capacityLevel: CapacityLevel
  careCapabilities: CareCapability[]
  conditions: Record<string, ProviderConditionProfile>
  exclusions: string[]
  qualitySignals: ProviderQualitySignals
  governance: ProviderGovernance
}

export interface ConditionDetail {
  key: string
  label: string
  complexity: 'low' | 'medium' | 'high'
}

export interface ConditionCategory {
  key: string
  label: string
  details: ConditionDetail[]
}

export interface PatientRequest {
  id: string
  insurancePlan: string
  zipCode: string
  maxDistanceMiles: number
  ageGroup: AgeGroup
  conditionCategory: string
  conditionDetail: string
  intent: PatientIntent
  carePath: CarePath
  urgencyDays: number
}

export interface ProviderScoreBreakdown {
  totalScore: number
  expertiseScore: number
  intentScore: number
  carePathScore: number
  qualityScore: number
  availabilityScore: number
  distanceScore: number
  penalties: number
  distanceMiles: number
}

export interface RankedProviderMatch {
  provider: ProviderProfile
  score: ProviderScoreBreakdown
  reasons: string[]
}

export interface MatchResult {
  request: PatientRequest
  primaryMatch: RankedProviderMatch | null
  alternatives: RankedProviderMatch[]
  requiresManualTriage: boolean
}
