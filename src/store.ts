/** The subset of Vicinae's `LocalStorage` the store needs. */
export interface KeyValueStorage {
  getItem(key: string): Promise<unknown>
  setItem(key: string, value: string): Promise<void>
}

export interface JsonStore<T> {
  /** The stored value, or the fallback when missing, not a string or not valid JSON. */
  get(): Promise<T>
  set(value: T): Promise<void>
  /** Reads, transforms and writes back the value; resolves with the new value. */
  update(change: (current: T) => T): Promise<T>
}

/**
 * A typed JSON value kept under one storage key. Pass Vicinae's `LocalStorage`
 * as `storage`; it is injected so the store stays testable without the
 * Vicinae runtime.
 */
export function createJsonStore<T>(
  storage: KeyValueStorage,
  key: string,
  fallback: T
): JsonStore<T> {
  const get = async (): Promise<T> => {
    const raw = await storage.getItem(key)
    if (typeof raw !== 'string') return fallback
    try {
      return JSON.parse(raw) as T
    } catch {
      return fallback
    }
  }
  const set = (value: T) => storage.setItem(key, JSON.stringify(value))
  return {
    get,
    set,
    async update(change) {
      const next = change(await get())
      await set(next)
      return next
    },
  }
}
