import type { Middleware } from '@reduxjs/toolkit'

import {
  clearSession,
  removeSessionUser,
  saveSessionUser,
  setSessionUser,
} from '@/entities/session'

export const sessionMiddleware: Middleware = () => (next) => (action) => {
  const result = next(action)

  if (setSessionUser.match(action)) {
    saveSessionUser(action.payload)
  }

  if (clearSession.match(action)) {
    removeSessionUser()
  }

  return result
}
