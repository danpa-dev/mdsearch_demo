import type { ConditionCategory, ConditionDetail, ConditionFitLevel } from '../types/matching'

export const insurancePlans = [
  'Apex PPO',
  'Blue Horizon HMO',
  'Prairie Health Gold',
  'UnitedCare Plus',
  'Metro Choice EPO',
]

export const conditionCategories: ConditionCategory[] = [
  {
    key: 'hip_knee',
    label: 'Hip & Knee',
    details: [
      { key: 'hip_arthritis', label: 'Hip arthritis', complexity: 'medium' },
      { key: 'knee_osteoarthritis', label: 'Knee osteoarthritis', complexity: 'medium' },
      { key: 'meniscus_tear', label: 'Meniscus tear', complexity: 'medium' },
      { key: 'acl_tear', label: 'ACL tear', complexity: 'high' },
    ],
  },
  {
    key: 'spine',
    label: 'Spine',
    details: [
      { key: 'lumbar_radiculopathy', label: 'Lumbar radiculopathy', complexity: 'high' },
      { key: 'cervical_myelopathy', label: 'Cervical myelopathy', complexity: 'high' },
      { key: 'chronic_low_back_pain', label: 'Chronic low back pain', complexity: 'medium' },
      { key: 'sciatica', label: 'Sciatica', complexity: 'medium' },
    ],
  },
  {
    key: 'hand_wrist',
    label: 'Hand & Wrist',
    details: [
      { key: 'carpal_tunnel_syndrome', label: 'Carpal tunnel syndrome', complexity: 'medium' },
      { key: 'distal_radius_fracture', label: 'Distal radius fracture', complexity: 'high' },
      { key: 'trigger_finger', label: 'Trigger finger', complexity: 'low' },
      { key: 'thumb_arthritis', label: 'Thumb arthritis', complexity: 'medium' },
    ],
  },
  {
    key: 'sports',
    label: 'Sports Medicine',
    details: [
      { key: 'rotator_cuff_tear', label: 'Rotator cuff tear', complexity: 'high' },
      { key: 'shoulder_instability', label: 'Shoulder instability', complexity: 'high' },
      { key: 'ankle_sprain', label: 'Ankle sprain', complexity: 'low' },
      { key: 'patellar_tendinopathy', label: 'Patellar tendinopathy', complexity: 'medium' },
    ],
  },
  {
    key: 'non_surgical_pain',
    label: 'Pain & Non-Surgical Care',
    details: [
      { key: 'facet_joint_pain', label: 'Facet joint pain', complexity: 'medium' },
      { key: 'neck_pain_non_neuro', label: 'Neck pain without neurologic deficit', complexity: 'low' },
      { key: 'post_op_rehab_needs', label: 'Post-op rehab needs', complexity: 'medium' },
      { key: 'joint_pain_without_imaging', label: 'Joint pain without imaging', complexity: 'low' },
    ],
  },
  {
    key: 'pediatrics',
    label: 'Pediatrics',
    details: [
      { key: 'pediatric_scoliosis', label: 'Pediatric scoliosis', complexity: 'high' },
      { key: 'growth_plate_fracture', label: 'Growth plate fracture', complexity: 'high' },
      { key: 'pediatric_knee_pain', label: 'Pediatric knee pain', complexity: 'medium' },
    ],
  },
]

export const fitLevelLabel: Record<ConditionFitLevel, string> = {
  foremost: 'Foremost Expert',
  frequent: 'Frequently Treats/Diagnoses',
  also: 'Also Treats/Diagnoses',
  none: "Doesn't Treat/Diagnose",
}

export const fitLevelScore: Record<ConditionFitLevel, number> = {
  foremost: 1,
  frequent: 0.75,
  also: 0.4,
  none: 0,
}

export const allConditionDetails: ConditionDetail[] = conditionCategories.flatMap((category) => category.details)

export const conditionByKey = Object.fromEntries(allConditionDetails.map((detail) => [detail.key, detail]))

export const categoryByDetailKey = Object.fromEntries(
  conditionCategories.flatMap((category) => category.details.map((detail) => [detail.key, category.key])),
)

export const getConditionLabel = (key: string): string => conditionByKey[key]?.label ?? key

export const getCategoryLabel = (key: string): string =>
  conditionCategories.find((category) => category.key === key)?.label ?? key
