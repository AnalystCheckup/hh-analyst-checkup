import { useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router'

import { loginAdmin } from '../api/admin-login.api'

import { useAppDispatch } from '@/app/store'
import { fetchSessionUser, setSessionUser } from '@/entities/session'
import { profileApi } from '@/features/auth/magic-link/api/profile-api'
import { getErrorMessage, isStatus } from '@/shared/lib/errors'

const DEFAULT_ADMIN_REDIRECT = '/admin-panel'

function getSafeReturnTo(value: string | null): string {
  if (!value?.startsWith('/admin-panel')) {
    return DEFAULT_ADMIN_REDIRECT
  }

  return value
}

export function useAdminLoginForm() {
  const dispatch = useAppDispatch()
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)

  const submit = async (): Promise<void> => {
    const trimmedEmail = email.trim()

    if (!trimmedEmail || !password) {
      setError('Введите почту и пароль')
      return
    }

    setError(null)
    setIsSubmitting(true)

    try {
      await loginAdmin({ email: trimmedEmail, password })

      const freshUser = await fetchSessionUser()

      if (freshUser.role !== 'ADMIN' && freshUser.role !== 'SUPER_ADMIN') {
        setError('Вход доступен только администраторам')
        return
      }

      void dispatch(profileApi.util.upsertQueryData('getProfile', undefined, freshUser))
      dispatch(setSessionUser(freshUser))

      void navigate(getSafeReturnTo(searchParams.get('returnTo')), { replace: true })
    } catch (requestError) {
      setError(
        isStatus(requestError, 401)
          ? 'Неверная почта или пароль'
          : getErrorMessage(requestError, 'Не удалось выполнить вход. Попробуйте ещё раз.'),
      )
    } finally {
      setIsSubmitting(false)
    }
  }

  return {
    email,
    error,
    isSubmitting,
    password,
    setEmail,
    setPassword,
    submit,
  }
}
