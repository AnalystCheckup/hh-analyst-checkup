import { createSlice, type PayloadAction } from '@reduxjs/toolkit'

import type { UniversityId } from '@/shared/types/ids'

export type UserRole = 'ADMIN' | 'CANDIDATE' | 'SUPER_ADMIN'
export type UserStatus = 'PENDING' | 'COMPLETED' | 'INVITED' | 'DISABLED'

type BaseSessionUser = {
  firstName: string | null
  lastName: string | null
  middleName: string | null
  birthDate: string | null
  age: number | null
  universityId: UniversityId | null
  universityName: string | null
  tokenExpiresAt: string
}

export type SessionStaffAdmin = SessionAdmin | SessionSuperAdmin

export type SessionSuperAdmin = BaseSessionUser & {
  role: 'SUPER_ADMIN'
  status: 'COMPLETED'
}

export type SessionAdmin = BaseSessionUser & {
  role: 'ADMIN'
  status: 'COMPLETED' | 'DISABLED'
}

export type SessionCandidate = BaseSessionUser & {
  role: 'CANDIDATE'
  status: UserStatus
}

export type SessionUser = SessionSuperAdmin | SessionAdmin | SessionCandidate

type SessionState = {
  user: SessionUser | null
}

const initialState: SessionState = {
  user: null,
}

const sessionSlice = createSlice({
  name: 'session',
  initialState,
  reducers: {
    setSessionUser: (state, action: PayloadAction<SessionUser>) => {
      state.user = action.payload
    },
    clearSession: (state) => {
      state.user = null
    },
  },
})

export const { clearSession, setSessionUser } = sessionSlice.actions
export const sessionReducer = sessionSlice.reducer
