import type { SessionUser } from '@/entities/session'
import { baseApi } from '@/shared/api/base-api-rtk'

export const profileApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getProfile: builder.query<SessionUser, undefined>({
      query: () => ({ url: '/profile', method: 'GET' }),
    }),
  }),
})

export const { useGetProfileQuery } = profileApi
