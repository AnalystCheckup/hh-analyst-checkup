import { type ReactElement, useEffect } from 'react'
import { Navigate, useLocation } from 'react-router'

import { useAppDispatch, useAppSelector } from '@/app/store'
import type { SessionUser, UserRole } from '@/entities/session'
import { selectIsAuthenticated, selectSessionUser, setSessionUser } from '@/entities/session'
import { useGetProfileQuery } from '@/features/auth/magic-link/api/profile-api'

type PrivateRouteProps = {
  children: ReactElement
  requiredRole?: UserRole[]
}

export function PrivateRoute({ children, requiredRole }: PrivateRouteProps) {
  const dispatch = useAppDispatch()
  const location = useLocation()
  const isAuthenticated = useAppSelector(selectIsAuthenticated)
  const user = useAppSelector(selectSessionUser)

  const { data, isError, isLoading } = useGetProfileQuery(undefined, {
    skip: isAuthenticated,
  })

  useEffect(() => {
    if (data) {
      dispatch(setSessionUser(data))
    }
  }, [data, dispatch])

  const effectiveUser: SessionUser | null = user ?? data ?? null

  if (isLoading) {
    return null
  }

  if (!effectiveUser && (isError || !isAuthenticated)) {
    if (location.pathname.startsWith('/admin-panel')) {
      const returnTo = `${location.pathname}${location.search}`

      return <Navigate to={`/admin-login?returnTo=${encodeURIComponent(returnTo)}`} replace />
    }

    return <Navigate to="/401" replace />
  }

  if (requiredRole && effectiveUser && !requiredRole.includes(effectiveUser.role)) {
    return <Navigate to="/403" replace />
  }

  return children
}
