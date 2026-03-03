import { allConditionDetails } from '../data/referenceData'
import type { ProviderConditionProfile, ProviderProfile } from '../types/matching'

const conditionDefaults = (): Record<string, ProviderConditionProfile> =>
  Object.fromEntries(
    allConditionDetails.map((detail) => [
      detail.key,
      { diagnoseLevel: 'none', treatLevel: 'none' } as ProviderConditionProfile,
    ]),
  ) as Record<string, ProviderConditionProfile>

export const createEmptyProvider = (): ProviderProfile => ({
  id: `provider-${Date.now()}`,
  name: '',
  title: 'MD',
  subspecialty: 'General Orthopedics',
  locationZip: '60601',
  acceptedInsurances: [],
  ageGroups: ['adult'],
  nextAvailableDays: 3,
  capacityLevel: 'open',
  careCapabilities: ['diagnostic', 'non_surgical'],
  conditions: conditionDefaults(),
  exclusions: [],
  qualitySignals: {
    surgeryConversionRate: 0.2,
    surgicalComplicationIndex: 0.15,
  },
  governance: {
    designationSource: 'self_reported',
    approvalStatus: 'provisional',
    lastReviewedAt: new Date().toISOString().slice(0, 10),
  },
})
