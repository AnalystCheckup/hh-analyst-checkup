import { Navigate } from 'react-router'

import { RegisterForm } from '@features/auth/register'

import { useAppSelector } from '@/app/store'
import { selectSessionUser } from '@/entities/session'
import { useGetProfileQuery } from '@/features/auth/magic-link/api/profile-api'

export function RegisterPage() {
  const user = useAppSelector(selectSessionUser)
  const { data, isLoading, isError } = useGetProfileQuery(undefined)

  const effectiveUser = user ?? data ?? null

  if (effectiveUser?.status === 'COMPLETED') {
    if (effectiveUser.role === 'ADMIN' || effectiveUser.role === 'SUPER_ADMIN') {
      return <Navigate to="/admin-panel" replace />
    } else {
      return <Navigate to="/profile" replace />
    }
  }

  if (isLoading) {
    return null
  }

  if (isError) {
    return <Navigate to="/401" replace />
  }

  return <RegisterForm />
}
