import type { RootState } from '@/app/store'

export const selectSessionUser = (state: RootState) => state.session.user
export const selectIsAuthenticated = (state: RootState) => state.session.user !== null
export const selectIsAdmin = (state: RootState) => {
  const user = state.session.user
  return user !== null && (user.role === 'ADMIN' || user.role === 'SUPER_ADMIN')
}
export const selectIsSuperAdmin = (state: RootState) => {
  const user = state.session.user
  return user !== null && user.role === 'SUPER_ADMIN'
}
