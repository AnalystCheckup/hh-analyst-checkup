import type { RootState } from '@/app/store'

export const selectSessionUser = (state: RootState) => state.session.user
export const selectIsAuthenticated = (state: RootState) => state.session.user !== null
