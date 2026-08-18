import { type ReactNode, useEffect } from 'react'
import { useLocation } from 'react-router'

import { useAppDispatch } from '@/app/store'
import { setSessionUser } from '@/entities/session'
import { useGetProfileQuery } from '@/features/auth/magic-link/api/profile-api'

type SessionProviderProps = {
  children: ReactNode
}

export function SessionProvider({ children }: SessionProviderProps) {
  const dispatch = useAppDispatch()
  const { pathname } = useLocation()
  const { data } = useGetProfileQuery(undefined, {
    // A parallel anonymous /profile request can overwrite the authenticated
    // JSESSIONID returned by the magic-link request.
    skip: pathname === '/magic-link',
  })

  useEffect(() => {
    if (data) {
      dispatch(setSessionUser(data))
    }
  }, [data, dispatch])

  return <>{children}</>
}
