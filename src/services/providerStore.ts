import { seedProviders } from '../data/seedProviders'
import type { ProviderProfile } from '../types/matching'

const STORAGE_KEY = 'mvp_provider_profiles_v1'

const clone = (providers: ProviderProfile[]): ProviderProfile[] => JSON.parse(JSON.stringify(providers))

export const loadProviders = (): ProviderProfile[] => {
  const raw = localStorage.getItem(STORAGE_KEY)

  if (!raw) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(seedProviders))
    return clone(seedProviders)
  }

  try {
    const parsed = JSON.parse(raw) as ProviderProfile[]
    return parsed
  } catch {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(seedProviders))
    return clone(seedProviders)
  }
}

export const saveProviders = (providers: ProviderProfile[]): void => {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(providers))
}

export const saveProvider = (profile: ProviderProfile): ProviderProfile[] => {
  const providers = loadProviders()
  const index = providers.findIndex((provider) => provider.id === profile.id)

  if (index >= 0) {
    providers[index] = profile
  } else {
    providers.push(profile)
  }

  saveProviders(providers)
  return providers
}

export const resetProviders = (): ProviderProfile[] => {
  saveProviders(seedProviders)
  return clone(seedProviders)
}

export const getStorageKey = (): string => STORAGE_KEY
