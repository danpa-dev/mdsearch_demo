import type { ProviderProfile } from '../../types/matching'

interface ProviderListProps {
  providers: ProviderProfile[]
  selectedId: string | null
  onSelect: (providerId: string) => void
}

export function ProviderList({ providers, selectedId, onSelect }: ProviderListProps) {
  return (
    <div className="panel stack-sm provider-list">
      <div className="list-header">
        <h2>Providers</h2>
        <span className="muted">{providers.length} profiles</span>
      </div>
      <ul>
        {providers.map((provider) => (
          <li key={provider.id}>
            <button
              type="button"
              className={provider.id === selectedId ? 'provider-chip active' : 'provider-chip'}
              onClick={() => onSelect(provider.id)}
            >
              <strong>{provider.name || 'Unnamed provider'}</strong>
              <span>{provider.subspecialty}</span>
            </button>
          </li>
        ))}
      </ul>
    </div>
  )
}
