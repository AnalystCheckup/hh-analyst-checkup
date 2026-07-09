import { type ReactNode, useEffect } from 'react'

import { useAppDispatch } from '@/app/store'
import { setSessionUser } from '@/entities/session'
import { useGetProfileQuery } from '@/features/auth/magic-link/api/profile-api'

type SessionProviderProps = {
  children: ReactNode
}

export function SessionProvider({ children }: SessionProviderProps) {
  const dispatch = useAppDispatch()
  const { data } = useGetProfileQuery(undefined)

  useEffect(() => {
    if (data) {
      dispatch(setSessionUser(data))
    }
  }, [data, dispatch])

  return <>{children}</>
}
