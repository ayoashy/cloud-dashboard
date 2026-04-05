export function lsGet<T>(key: string): T | null {
  try {
    const raw = localStorage.getItem(key)
    if (raw === null) return null
    return JSON.parse(raw) as T
  } catch {
    return null
  }
}

export function lsSet<T>(key: string, value: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(value))
  } catch {
    console.warn(`[ls] Failed to write key "${key}"`)
  }
}

export function lsRemove(key: string): void {
  localStorage.removeItem(key)
}

export function lsHas(key: string): boolean {
  return localStorage.getItem(key) !== null
}
