import { afterEach, beforeEach, describe, expect, it } from 'vitest'

import { getSessionUser, removeSessionUser, saveSessionUser } from './session-storage'

describe('session storage', () => {
  beforeEach(() => {
    localStorage.clear()
    sessionStorage.clear()
  })

  afterEach(() => {
    localStorage.clear()
    sessionStorage.clear()
  })

  it('saves and reads session user', () => {
    saveSessionUser({ firstName: 'John', lastName: 'Doe' })

    expect(getSessionUser()).toEqual({ firstName: 'John', lastName: 'Doe' })
  })

  it('returns null for malformed data', () => {
    localStorage.setItem('user.state', JSON.stringify({ firstName: 'John' }))

    expect(getSessionUser()).toBeNull()
  })

  it('removes session user', () => {
    saveSessionUser({ firstName: 'John', lastName: 'Doe' })
    removeSessionUser()

    expect(getSessionUser()).toBeNull()
  })
})
