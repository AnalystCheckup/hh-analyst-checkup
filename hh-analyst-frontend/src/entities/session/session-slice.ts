import { createSlice, type PayloadAction } from '@reduxjs/toolkit'

export type SessionUser = {
  firstName: string
  lastName: string
}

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
