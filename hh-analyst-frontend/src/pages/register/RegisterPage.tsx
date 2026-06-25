import { Navigate } from 'react-router'

import { RegisterForm } from '@features/auth/register'

import { useAppSelector } from '@/app/store'
import { selectSessionUser } from '@/entities/session'

export function RegisterPage() {
  const user = useAppSelector(selectSessionUser)

  if (user?.status === 'COMPLETED') {
    if (user.role === 'ADMIN') {
      return <Navigate to="/admin-panel" replace />
    } else {
      return <Navigate to="/profile" replace />
    }
  }

  return <RegisterForm />
}
