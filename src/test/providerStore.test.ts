import { beforeEach, describe, expect, it } from 'vitest'
import { loadProviders, resetProviders, saveProvider } from '../services/providerStore'

describe('providerStore', () => {
  beforeEach(() => {
    localStorage.clear()
  })

  it('persists provider edits across reloads', () => {
    const providers = resetProviders()
    const target = providers.find((provider) => provider.id === 'dr-leah-patel')

    if (!target) {
      throw new Error('Expected seed provider missing')
    }

    saveProvider({
      ...target,
      name: 'Dr. Leah Patel Updated',
      nextAvailableDays: 9,
    })

    const reloaded = loadProviders().find((provider) => provider.id === target.id)
    expect(reloaded?.name).toBe('Dr. Leah Patel Updated')
    expect(reloaded?.nextAvailableDays).toBe(9)
  })

  it('resets to seed values', () => {
    const providers = resetProviders()
    const target = providers.find((provider) => provider.id === 'dr-leah-patel')

    if (!target) {
      throw new Error('Expected seed provider missing')
    }

    saveProvider({
      ...target,
      nextAvailableDays: 11,
    })

    const restored = resetProviders().find((provider) => provider.id === target.id)
    expect(restored?.nextAvailableDays).toBe(3)
  })
})
