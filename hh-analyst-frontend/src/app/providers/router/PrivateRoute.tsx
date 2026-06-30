import type { ReactElement } from 'react'
import { Navigate } from 'react-router'

import { useAppDispatch, useAppSelector } from '@/app/store'
import type { UserRole } from '@/entities/session'
import { selectIsAuthenticated, selectSessionUser, setSessionUser } from '@/entities/session'
import { useGetProfileQuery } from '@/features/auth/magic-link/api/profile-api'

type PrivateRouteProps = {
  children: ReactElement
  requiredRole?: UserRole
}

export function PrivateRoute({ children, requiredRole }: PrivateRouteProps) {
  const dispatch = useAppDispatch()
  const isAuthenticated = useAppSelector(selectIsAuthenticated)
  const user = useAppSelector(selectSessionUser)

  const { data, isSuccess, isError, isLoading } = useGetProfileQuery(undefined, {
    skip: isAuthenticated,
  })

  if (isSuccess) {
    dispatch(setSessionUser(data))
  }

  if (isLoading) {
    return null
  }

  if (isError && !isAuthenticated) {
    return <Navigate to="/401" replace />
  }

  if (requiredRole && user?.role !== requiredRole) {
    return <Navigate to="/403" replace />
  }

  return children
}
