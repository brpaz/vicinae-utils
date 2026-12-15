import { describe, expect, it } from 'vitest'
import { createJsonStore, type KeyValueStorage } from './store.js'

const memoryStorage = (): KeyValueStorage & { data: Map<string, unknown> } => {
  const data = new Map<string, unknown>()
  return {
    data,
    getItem: async (key) => data.get(key),
    setItem: async (key, value) => void data.set(key, value),
  }
}

describe('createJsonStore', () => {
  it('returns the fallback when nothing is stored', async () => {
    const store = createJsonStore(memoryStorage(), 'k', [] as string[])
    await expect(store.get()).resolves.toEqual([])
  })

  it('round-trips values', async () => {
    const store = createJsonStore(memoryStorage(), 'k', [] as string[])
    await store.set(['a', 'b'])
    await expect(store.get()).resolves.toEqual(['a', 'b'])
  })

  it('returns the fallback for corrupt or non-string data', async () => {
    const storage = memoryStorage()
    const store = createJsonStore(storage, 'k', { n: 0 })
    storage.data.set('k', '{not json')
    await expect(store.get()).resolves.toEqual({ n: 0 })
    storage.data.set('k', 42)
    await expect(store.get()).resolves.toEqual({ n: 0 })
  })

  it('updates from the current value and returns the new one', async () => {
    const store = createJsonStore(memoryStorage(), 'k', [] as number[])
    await store.update((items) => [...items, 1])
    await expect(store.update((items) => [...items, 2])).resolves.toEqual([
      1, 2,
    ])
    await expect(store.get()).resolves.toEqual([1, 2])
  })
})
