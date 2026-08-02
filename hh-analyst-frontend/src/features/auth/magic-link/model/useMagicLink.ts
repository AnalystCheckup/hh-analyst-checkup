import { useEffect, useRef, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router'

import { completeMagicLink } from '../api/magic-link.api'

import { useAppDispatch } from '@/app/store'
import type { SessionUser } from '@/entities/session'
import { setSessionUser, type UserRole, type UserStatus } from '@/entities/session'
import { apiRequest } from '@/shared/api'
import { getErrorMessage, normalizeApiError } from '@/shared/lib/errors'

function getRedirectByRole(role: UserRole, status: UserStatus): string {
  if (status === 'INVITED') {
    return '/'
  }
  if (role === 'ADMIN' || role === 'SUPER_ADMIN') {
    return '/admin-panel'
  }
  return '/profile'
}

export function useMagicLink() {
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()
  const dispatch = useAppDispatch()
  const startedRef = useRef(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (startedRef.current) {
      return
    }
    startedRef.current = true

    const token = searchParams.get('token')

    if (!token) {
      void navigate('/401', { replace: true })
      return
    }

    const authorize = async () => {
      try {
        await completeMagicLink(token)

        const user = await apiRequest<SessionUser>({
          method: 'GET',
          url: '/profile',
        })

        dispatch(setSessionUser(user))
        void navigate(getRedirectByRole(user.role, user.status), { replace: true })
      } catch (requestError) {
        const appError = normalizeApiError(requestError, '')

        if (appError.status >= 400 && appError.status < 500) {
          void navigate('/401', { replace: true })
          return
        }

        setError(
          getErrorMessage(
            requestError,
            'Не удалось выполнить вход. Проверьте подключение и попробуйте открыть ссылку ещё раз.',
          ),
        )
      }
    }

    void authorize()
  }, [navigate, searchParams, dispatch])

  return { error }
}
