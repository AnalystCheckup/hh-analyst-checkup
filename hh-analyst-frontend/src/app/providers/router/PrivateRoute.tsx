import type { ReactElement } from 'react'
import { Navigate } from 'react-router'

import { useAppSelector } from '@/app/store'
import type { UserRole } from '@/entities/session'
import { selectIsAuthenticated, selectSessionUser } from '@/entities/session'

type PrivateRouteProps = {
  children: ReactElement
  requiredRole?: UserRole
}

export function PrivateRoute({ children, requiredRole }: PrivateRouteProps) {
  const isAuthenticated = useAppSelector(selectIsAuthenticated)
  const user = useAppSelector(selectSessionUser)

  if (!isAuthenticated) {
    return <Navigate to="/401" replace />
  }

  if (requiredRole && user?.role !== requiredRole) {
    return <Navigate to="/403" replace />
  }

  return children
}
