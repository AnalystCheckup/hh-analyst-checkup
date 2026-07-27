import { createSlice, type PayloadAction } from '@reduxjs/toolkit'

export type UserRole = 'ADMIN' | 'CANDIDATE'
export type UserStatus = 'PENDING' | 'COMPLETED' | 'INVITED'

type BaseSessionUser = {
  firstName: string | null
  lastName: string | null
  middleName: string | null
  birthDate: string | null
  age: number | null
  university: string | null
  tokenExpiresAt: string
}

export type SessionAdmin = BaseSessionUser & {
  role: 'ADMIN'
  status: 'COMPLETED'
}

export type SessionCandidate = BaseSessionUser & {
  role: 'CANDIDATE'
  status: 'PENDING' | 'COMPLETED' | 'INVITED'
}

export type SessionUser = SessionAdmin | SessionCandidate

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
