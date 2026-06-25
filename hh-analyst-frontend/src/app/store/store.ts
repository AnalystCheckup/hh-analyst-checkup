import { configureStore } from '@reduxjs/toolkit'

import { sessionReducer } from '@/entities/session'
import { baseApi } from '@/shared/api/base-api-rtk'

export const store = configureStore({
  reducer: {
    session: sessionReducer,
    [baseApi.reducerPath]: baseApi.reducer,
  },
  middleware: (getDefaultMiddleware) => getDefaultMiddleware().concat(baseApi.middleware),
})

export type RootState = ReturnType<typeof store.getState>
export type AppDispatch = typeof store.dispatch
