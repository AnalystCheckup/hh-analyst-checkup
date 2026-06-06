import { CacheType } from './enum'

export function getStorage(type: CacheType): Storage {
  return type === CacheType.LOCAL ? localStorage : sessionStorage
}

function readStorage(storage: Storage, key: string): string | null {
  try {
    return storage.getItem(key)
  } catch {
    return null
  }
}

function writeStorage(storage: Storage, key: string, value: string): void {
  try {
    storage.setItem(key, value)
  } catch {
    // noop
  }
}

function removeStorage(storage: Storage, key: string): void {
  try {
    storage.removeItem(key)
  } catch {
    // noop
  }
}

export const getLocalItem = (key: string): string | null => readStorage(localStorage, key)
export const setLocalItem = (key: string, value: string): void => {
  writeStorage(localStorage, key, value)
}
export const removeLocalItem = (key: string): void => {
  removeStorage(localStorage, key)
}

export const getSessionItem = (key: string): string | null => readStorage(sessionStorage, key)
export const setSessionItem = (key: string, value: string): void => {
  writeStorage(sessionStorage, key, value)
}
export const removeSessionItem = (key: string): void => {
  removeStorage(sessionStorage, key)
}

export const readJson = (key: string, type: CacheType = CacheType.LOCAL): unknown => {
  try {
    const data: string | null = readStorage(getStorage(type), key)
    return data ? JSON.parse(data) : null
  } catch {
    return null
  }
}

export const writeJson = (key: string, value: unknown, type: CacheType = CacheType.LOCAL): void => {
  try {
    writeStorage(getStorage(type), key, JSON.stringify(value))
  } catch {
    // noop
  }
}

export const removeJson = (key: string, type: CacheType = CacheType.LOCAL): void => {
  removeStorage(getStorage(type), key)
}

export const removeByPrefix = (prefix: string, type: CacheType = CacheType.LOCAL): void => {
  try {
    const storage: Storage = getStorage(type)
    Object.keys(storage).forEach((key) => {
      if (key.startsWith(prefix)) {
        removeStorage(storage, key)
      }
    })
  } catch {
    // noop
  }
}
