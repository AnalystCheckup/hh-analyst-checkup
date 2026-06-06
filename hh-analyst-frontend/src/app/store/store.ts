import { configureStore } from '@reduxjs/toolkit'

import { sessionMiddleware } from './middleware'

import { sessionReducer } from '@/entities/session'

export const store = configureStore({
  reducer: {
    session: sessionReducer,
  },
  middleware: (getDefaultMiddleware) => getDefaultMiddleware().concat(sessionMiddleware),
})

export type RootState = ReturnType<typeof store.getState>
export type AppDispatch = typeof store.dispatch
