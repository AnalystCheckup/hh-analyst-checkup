import { Navigate, useSearchParams } from 'react-router'

import { useAppSelector } from '@/app/store'
import { selectSessionUser } from '@/entities/session'
import { AdminLoginForm } from '@/features/auth/admin-login'
import { useGetProfileQuery } from '@/features/auth/magic-link/api/profile-api'

const DEFAULT_ADMIN_REDIRECT = '/admin-panel'

function getSafeReturnTo(value: string | null): string {
  if (!value?.startsWith('/admin-panel')) {
    return DEFAULT_ADMIN_REDIRECT
  }

  return value
}

function getAuthorizedRedirect(role: string, returnTo: string | null): string {
  if (role === 'ADMIN' || role === 'SUPER_ADMIN') {
    return getSafeReturnTo(returnTo)
  }

  return '/profile'
}

export function AdminLoginPage() {
  const user = useAppSelector(selectSessionUser)
  const [searchParams] = useSearchParams()
  const { data, isLoading } = useGetProfileQuery(undefined, {
    skip: user !== null,
  })

  const effectiveUser = user ?? data ?? null

  if (effectiveUser?.status === 'COMPLETED') {
    return (
      <Navigate
        to={getAuthorizedRedirect(effectiveUser.role, searchParams.get('returnTo'))}
        replace
      />
    )
  }

  if (isLoading) {
    return null
  }

  return <AdminLoginForm />
}
