import type { ReactElement } from 'react'
import { Navigate } from 'react-router'

import { useAppSelector } from '@/app/store'
import { selectIsAuthenticated } from '@/entities/session'

type PrivateRouteProps = {
  children: ReactElement
}

export function PrivateRoute({ children }: PrivateRouteProps) {
  const isAuthenticated = useAppSelector(selectIsAuthenticated)

  if (!isAuthenticated) {
    return <Navigate to="/401" replace />
  }

  return children
}
