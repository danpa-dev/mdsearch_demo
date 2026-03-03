import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { ProviderEditor } from '../components/provider/ProviderEditor'
import { ProviderList } from '../components/provider/ProviderList'
import { createEmptyProvider } from '../services/providerFactory'
import { loadProviders, resetProviders, saveProvider } from '../services/providerStore'
import type { ProviderProfile } from '../types/matching'

export function ProviderAdminPage() {
  const [providers, setProviders] = useState<ProviderProfile[]>(() => loadProviders())
  const [selectedId, setSelectedId] = useState<string | null>(providers[0]?.id ?? null)
  const [draft, setDraft] = useState<ProviderProfile | null>(providers[0] ?? null)
  const [banner, setBanner] = useState('')

  const selectedProvider = useMemo(
    () => providers.find((provider) => provider.id === selectedId) ?? null,
    [providers, selectedId],
  )

  const selectProvider = (providerId: string) => {
    setSelectedId(providerId)
    const current = providers.find((provider) => provider.id === providerId) ?? null
    setDraft(current)
    setBanner('')
  }

  const createProvider = () => {
    const freshProvider = createEmptyProvider()
    setSelectedId(freshProvider.id)
    setDraft(freshProvider)
    setBanner('Created draft profile. Save to persist.')
  }

  const persistDraft = () => {
    if (!draft) {
      return
    }

    const updated = saveProvider(draft)
    setProviders(updated)
    setSelectedId(draft.id)
    setBanner(`Saved ${draft.name || draft.id}. Patient routing now uses this profile.`)
  }

  const restoreSeedData = () => {
    const restored = resetProviders()
    setProviders(restored)
    setSelectedId(restored[0]?.id ?? null)
    setDraft(restored[0] ?? null)
    setBanner('Seed data restored.')
  }

  return (
    <main className="page stack">
      <header className="page-header">
        <h1>Provider Admin</h1>
        <p>
          Configure who treats what. Changes persist in browser storage and immediately impact <Link to="/find-care">patient
          matching</Link>.
        </p>
      </header>

      <section className="toolbar panel">
        <button className="primary-button" type="button" onClick={createProvider}>
          Add provider
        </button>
        <button className="secondary-button" type="button" onClick={restoreSeedData}>
          Reset to seed data
        </button>
        {selectedProvider && <span className="muted">Currently selected: {selectedProvider.name}</span>}
      </section>

      {banner && <div className="notice">{banner}</div>}

      <section className="admin-layout">
        <ProviderList providers={providers} selectedId={selectedId} onSelect={selectProvider} />
        <ProviderEditor provider={draft} onChange={setDraft} onSave={persistDraft} />
      </section>
    </main>
  )
}
