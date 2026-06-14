import {
  getLocalItem,
  getSessionItem,
  removeLocalItem,
  removeSessionItem,
  setLocalItem,
  setSessionItem,
} from './core'
import { CacheType } from './enum'
import { type CachedValue } from './types'

export function readCache(key: string, type: CacheType = CacheType.LOCAL): unknown {
  try {
    const raw: string | null = type === CacheType.LOCAL ? getLocalItem(key) : getSessionItem(key)

    if (raw === null) {
      return null
    }

    const parsed: unknown = JSON.parse(raw)

    if (typeof parsed !== 'object' || parsed === null || !('data' in parsed)) {
      return null
    }

    return parsed.data
  } catch {
    return null
  }
}

export function writeCache(key: string, data: unknown, type: CacheType = CacheType.LOCAL): void {
  const payload: CachedValue<unknown> = {
    data,
    savedAt: Date.now(),
  }

  if (type === CacheType.LOCAL) {
    setLocalItem(key, JSON.stringify(payload))
  } else {
    setSessionItem(key, JSON.stringify(payload))
  }
}

export function removeCache(key: string, type: CacheType = CacheType.LOCAL) {
  if (type === CacheType.LOCAL) {
    removeLocalItem(key)
  } else {
    removeSessionItem(key)
  }
}
