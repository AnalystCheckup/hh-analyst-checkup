import { afterEach, beforeEach, describe, expect, it } from 'vitest'

import { readCache, removeCache, writeCache } from './cache'
import { CacheType } from './enum'

describe('storage cache', () => {
  beforeEach(() => {
    localStorage.clear()
    sessionStorage.clear()
  })

  afterEach(() => {
    localStorage.clear()
    sessionStorage.clear()
  })

  it('записалось и прочиталось значение localStorage', () => {
    writeCache('user', { firstName: 'John' })

    expect(readCache('user')).toEqual({ firstName: 'John' })
  })

  it('записалось и прочиталось значение sessionStorage', () => {
    writeCache('user', { firstName: 'John' }, CacheType.SESSION)

    expect(readCache('user', CacheType.SESSION)).toEqual({ firstName: 'John' })
    expect(readCache('user')).toBeNull()
  })

  it('возвращает null за поломанное значение', () => {
    localStorage.setItem('user', '{broken')

    expect(readCache('user')).toBeNull()
  })

  it('removes cache entries', () => {
    writeCache('user', { firstName: 'John' })
    removeCache('user')

    expect(readCache('user')).toBeNull()
  })
})
