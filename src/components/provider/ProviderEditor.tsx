import { conditionCategories, fitLevelLabel, insurancePlans } from '../../data/referenceData'
import type {
  AgeGroup,
  CapacityLevel,
  CareCapability,
  ConditionFitLevel,
  GovernanceSource,
  GovernanceStatus,
  ProviderProfile,
} from '../../types/matching'

interface ProviderEditorProps {
  provider: ProviderProfile | null
  onChange: (provider: ProviderProfile) => void
  onSave: () => void
}

const fitLevels: ConditionFitLevel[] = ['foremost', 'frequent', 'also', 'none']
const ageOptions: AgeGroup[] = ['adult', 'pediatric']
const careOptions: CareCapability[] = ['diagnostic', 'non_surgical', 'surgical']

const toggleValue = <T,>(values: T[], value: T): T[] =>
  values.includes(value) ? values.filter((item) => item !== value) : [...values, value]

export function ProviderEditor({ provider, onChange, onSave }: ProviderEditorProps) {
  if (!provider) {
    return (
      <div className="panel">
        <h2>Select or create a provider</h2>
        <p className="muted">Use the provider list to choose a profile before editing.</p>
      </div>
    )
  }

  const updateField = <K extends keyof ProviderProfile>(key: K, value: ProviderProfile[K]) => {
    onChange({ ...provider, [key]: value })
  }

  const updateCondition = (
    conditionKey: string,
    field: 'diagnoseLevel' | 'treatLevel',
    value: ConditionFitLevel,
  ) => {
    onChange({
      ...provider,
      conditions: {
        ...provider.conditions,
        [conditionKey]: {
          ...provider.conditions[conditionKey],
          [field]: value,
        },
      },
    })
  }

  return (
    <div className="panel stack">
      <div className="list-header">
        <h2>Provider profile</h2>
        <button className="primary-button" type="button" onClick={onSave}>
          Save profile
        </button>
      </div>

      <section className="section-grid">
        <label>
          Provider ID
          <input value={provider.id} onChange={(event) => updateField('id', event.target.value)} />
        </label>
        <label>
          Name
          <input value={provider.name} onChange={(event) => updateField('name', event.target.value)} />
        </label>
        <label>
          Credentials
          <input value={provider.title} onChange={(event) => updateField('title', event.target.value)} />
        </label>
        <label>
          Subspecialty
          <input value={provider.subspecialty} onChange={(event) => updateField('subspecialty', event.target.value)} />
        </label>
        <label>
          ZIP
          <input value={provider.locationZip} onChange={(event) => updateField('locationZip', event.target.value)} />
        </label>
        <label>
          Next available (days)
          <input
            type="number"
            min={1}
            max={60}
            value={provider.nextAvailableDays}
            onChange={(event) => updateField('nextAvailableDays', Number(event.target.value))}
          />
        </label>
        <label>
          Capacity
          <select
            value={provider.capacityLevel}
            onChange={(event) => updateField('capacityLevel', event.target.value as CapacityLevel)}
          >
            <option value="open">Open</option>
            <option value="limited">Limited</option>
            <option value="full">Full</option>
          </select>
        </label>
      </section>

      <section className="stack-sm">
        <h3>Accepted insurance</h3>
        <div className="pill-grid">
          {insurancePlans.map((plan) => (
            <label key={plan} className="pill-option">
              <input
                type="checkbox"
                checked={provider.acceptedInsurances.includes(plan)}
                onChange={() => updateField('acceptedInsurances', toggleValue(provider.acceptedInsurances, plan))}
              />
              <span>{plan}</span>
            </label>
          ))}
        </div>
      </section>

      <section className="stack-sm">
        <h3>Age groups</h3>
        <div className="pill-grid">
          {ageOptions.map((ageGroup) => (
            <label key={ageGroup} className="pill-option">
              <input
                type="checkbox"
                checked={provider.ageGroups.includes(ageGroup)}
                onChange={() => updateField('ageGroups', toggleValue(provider.ageGroups, ageGroup))}
              />
              <span>{ageGroup}</span>
            </label>
          ))}
        </div>
      </section>

      <section className="stack-sm">
        <h3>Care capabilities</h3>
        <div className="pill-grid">
          {careOptions.map((capability) => (
            <label key={capability} className="pill-option">
              <input
                type="checkbox"
                checked={provider.careCapabilities.includes(capability)}
                onChange={() => updateField('careCapabilities', toggleValue(provider.careCapabilities, capability))}
              />
              <span>{capability.replace('_', ' ')}</span>
            </label>
          ))}
        </div>
      </section>

      <section className="section-grid">
        <label>
          Surgery conversion rate
          <input
            type="number"
            min={0}
            max={1}
            step="0.01"
            value={provider.qualitySignals.surgeryConversionRate}
            onChange={(event) =>
              onChange({
                ...provider,
                qualitySignals: {
                  ...provider.qualitySignals,
                  surgeryConversionRate: Number(event.target.value),
                },
              })
            }
          />
        </label>

        <label>
          Surgical complication index
          <input
            type="number"
            min={0}
            max={1}
            step="0.01"
            value={provider.qualitySignals.surgicalComplicationIndex}
            onChange={(event) =>
              onChange({
                ...provider,
                qualitySignals: {
                  ...provider.qualitySignals,
                  surgicalComplicationIndex: Number(event.target.value),
                },
              })
            }
          />
        </label>

        <label>
          Governance source
          <select
            value={provider.governance.designationSource}
            onChange={(event) =>
              onChange({
                ...provider,
                governance: {
                  ...provider.governance,
                  designationSource: event.target.value as GovernanceSource,
                },
              })
            }
          >
            <option value="data_driven">Data-driven</option>
            <option value="chair_approved">Chair-approved</option>
            <option value="self_reported">Self-reported</option>
          </select>
        </label>

        <label>
          Governance status
          <select
            value={provider.governance.approvalStatus}
            onChange={(event) =>
              onChange({
                ...provider,
                governance: {
                  ...provider.governance,
                  approvalStatus: event.target.value as GovernanceStatus,
                },
              })
            }
          >
            <option value="approved">Approved</option>
            <option value="provisional">Provisional</option>
            <option value="needs_review">Needs review</option>
          </select>
        </label>

        <label>
          Last reviewed date
          <input
            type="date"
            value={provider.governance.lastReviewedAt}
            onChange={(event) =>
              onChange({
                ...provider,
                governance: {
                  ...provider.governance,
                  lastReviewedAt: event.target.value,
                },
              })
            }
          />
        </label>
      </section>

      <section className="stack-sm">
        <h3>Case exclusions</h3>
        <div className="pill-grid">
          {conditionCategories.flatMap((category) =>
            category.details.map((detail) => (
              <label key={detail.key} className="pill-option">
                <input
                  type="checkbox"
                  checked={provider.exclusions.includes(detail.key)}
                  onChange={() => updateField('exclusions', toggleValue(provider.exclusions, detail.key))}
                />
                <span>{detail.label}</span>
              </label>
            )),
          )}
        </div>
      </section>

      <section className="stack-sm">
        <h3>Condition matrix (diagnose vs treat)</h3>
        <p className="muted">
          Assign each condition to one of four categories: Foremost, Frequent, Also, or Doesn't Treat/Diagnose.
        </p>

        {conditionCategories.map((category) => (
          <div key={category.key} className="condition-group">
            <h4>{category.label}</h4>
            <div className="table-scroll">
              <table>
                <thead>
                  <tr>
                    <th>Condition</th>
                    <th>Diagnose</th>
                    <th>Treat</th>
                  </tr>
                </thead>
                <tbody>
                  {category.details.map((detail) => (
                    <tr key={detail.key}>
                      <td>{detail.label}</td>
                      <td>
                        <select
                          value={provider.conditions[detail.key]?.diagnoseLevel ?? 'none'}
                          onChange={(event) =>
                            updateCondition(detail.key, 'diagnoseLevel', event.target.value as ConditionFitLevel)
                          }
                        >
                          {fitLevels.map((level) => (
                            <option key={level} value={level}>
                              {fitLevelLabel[level]}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td>
                        <select
                          value={provider.conditions[detail.key]?.treatLevel ?? 'none'}
                          onChange={(event) =>
                            updateCondition(detail.key, 'treatLevel', event.target.value as ConditionFitLevel)
                          }
                        >
                          {fitLevels.map((level) => (
                            <option key={level} value={level}>
                              {fitLevelLabel[level]}
                            </option>
                          ))}
                        </select>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        ))}
      </section>
    </div>
  )
}
