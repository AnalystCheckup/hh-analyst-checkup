import type { SessionUser } from './session-slice'

import { CacheType, readCache, removeCache, writeCache } from '@/shared/lib/storage'

const SESSION_USER_KEY = 'user.state'

function isSessionUser(value: unknown): value is SessionUser {
  if (typeof value !== 'object' || value === null) {
    return false
  }

  return (
    'firstName' in value &&
    typeof value.firstName === 'string' &&
    'lastName' in value &&
    typeof value.lastName === 'string'
  )
}

export function getSessionUser(): SessionUser | null {
  const value = readCache(SESSION_USER_KEY, CacheType.LOCAL)

  return isSessionUser(value) ? value : null
}

export function saveSessionUser(user: SessionUser): void {
  writeCache(SESSION_USER_KEY, user, CacheType.LOCAL)
}

export function removeSessionUser(): void {
  removeCache(SESSION_USER_KEY, CacheType.LOCAL)
}
