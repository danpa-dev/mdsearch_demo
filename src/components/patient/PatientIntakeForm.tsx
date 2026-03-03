import type { FormEvent } from 'react'
import { useMemo, useState } from 'react'
import { categoryByDetailKey, conditionCategories, insurancePlans } from '../../data/referenceData'
import type { PatientRequest } from '../../types/matching'

interface PatientIntakeFormProps {
  onSubmit: (request: PatientRequest) => void
}

const defaultCondition = conditionCategories[0].details[0]

export function PatientIntakeForm({ onSubmit }: PatientIntakeFormProps) {
  const [insurancePlan, setInsurancePlan] = useState(insurancePlans[0])
  const [zipCode, setZipCode] = useState('60614')
  const [maxDistanceMiles, setMaxDistanceMiles] = useState(15)
  const [ageGroup, setAgeGroup] = useState<'adult' | 'pediatric'>('adult')
  const [conditionCategory, setConditionCategory] = useState(conditionCategories[0].key)
  const [conditionDetail, setConditionDetail] = useState(defaultCondition.key)
  const [intent, setIntent] = useState<'diagnosis' | 'treatment'>('treatment')
  const [carePath, setCarePath] = useState<'non_surgical' | 'surgical' | 'either'>('either')
  const [urgencyDays, setUrgencyDays] = useState(7)

  const detailOptions = useMemo(
    () => conditionCategories.find((category) => category.key === conditionCategory)?.details ?? [],
    [conditionCategory],
  )

  const handleCategoryChange = (nextCategory: string) => {
    setConditionCategory(nextCategory)
    const firstDetail = conditionCategories.find((category) => category.key === nextCategory)?.details[0]
    if (firstDetail) {
      setConditionDetail(firstDetail.key)
    }
  }

  const handleDetailChange = (nextDetail: string) => {
    setConditionDetail(nextDetail)
    const inferredCategory = categoryByDetailKey[nextDetail]
    if (inferredCategory) {
      setConditionCategory(inferredCategory)
    }
  }

  const submit = (event: FormEvent) => {
    event.preventDefault()

    const request: PatientRequest = {
      id: `patient-${Date.now()}`,
      insurancePlan,
      zipCode,
      maxDistanceMiles,
      ageGroup,
      conditionCategory,
      conditionDetail,
      intent,
      carePath,
      urgencyDays,
    }

    onSubmit(request)
  }

  return (
    <form className="panel stack" onSubmit={submit}>
      <div>
        <h2>Tell us about your needs</h2>
        <p className="muted">We weight expertise fit first, then care path, then access factors.</p>
      </div>

      <section className="section-grid">
        <label>
          Insurance
          <select value={insurancePlan} onChange={(event) => setInsurancePlan(event.target.value)}>
            {insurancePlans.map((plan) => (
              <option key={plan} value={plan}>
                {plan}
              </option>
            ))}
          </select>
        </label>

        <label>
          ZIP code
          <input
            value={zipCode}
            onChange={(event) => setZipCode(event.target.value)}
            maxLength={5}
            inputMode="numeric"
            required
          />
        </label>

        <label>
          Distance preference
          <select
            value={maxDistanceMiles}
            onChange={(event) => setMaxDistanceMiles(Number(event.target.value))}
          >
            <option value={10}>Within 10 miles</option>
            <option value={15}>Within 15 miles</option>
            <option value={25}>Within 25 miles</option>
            <option value={40}>Within 40 miles</option>
          </select>
        </label>
      </section>

      <section className="section-grid">
        <label>
          Age group
          <select value={ageGroup} onChange={(event) => setAgeGroup(event.target.value as 'adult' | 'pediatric')}>
            <option value="adult">Adult</option>
            <option value="pediatric">Pediatric</option>
          </select>
        </label>

        <label>
          Condition category
          <select value={conditionCategory} onChange={(event) => handleCategoryChange(event.target.value)}>
            {conditionCategories.map((category) => (
              <option key={category.key} value={category.key}>
                {category.label}
              </option>
            ))}
          </select>
        </label>

        <label>
          Condition detail
          <select value={conditionDetail} onChange={(event) => handleDetailChange(event.target.value)}>
            {detailOptions.map((detail) => (
              <option key={detail.key} value={detail.key}>
                {detail.label}
              </option>
            ))}
          </select>
        </label>
      </section>

      <section className="section-grid">
        <label>
          Looking for
          <select value={intent} onChange={(event) => setIntent(event.target.value as 'diagnosis' | 'treatment')}>
            <option value="diagnosis">Diagnosis</option>
            <option value="treatment">Treatment</option>
          </select>
        </label>

        <label>
          Preferred care path
          <select
            value={carePath}
            onChange={(event) => setCarePath(event.target.value as 'non_surgical' | 'surgical' | 'either')}
          >
            <option value="either">Either</option>
            <option value="non_surgical">Non-surgical</option>
            <option value="surgical">Surgical consult</option>
          </select>
        </label>

        <label>
          Earliest acceptable appointment
          <select value={urgencyDays} onChange={(event) => setUrgencyDays(Number(event.target.value))}>
            <option value={2}>Within 2 days</option>
            <option value={7}>Within 1 week</option>
            <option value={14}>Within 2 weeks</option>
            <option value={21}>Within 3 weeks</option>
          </select>
        </label>
      </section>

      <button className="primary-button" type="submit">
        Find my best match
      </button>
    </form>
  )
}
