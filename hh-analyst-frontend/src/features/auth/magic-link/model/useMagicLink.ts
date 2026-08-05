import { useEffect, useRef } from 'react'
import { useNavigate, useSearchParams } from 'react-router'

import { completeMagicLink } from '../api/magic-link.api'

import { useAppDispatch } from '@/app/store'
import type { SessionUser } from '@/entities/session'
import { setSessionUser, type UserRole, type UserStatus } from '@/entities/session'
import { apiRequest } from '@/shared/api'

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
      } catch {
        void navigate('/401', { replace: true })
      }
    }

    void authorize()
  }, [navigate, searchParams, dispatch])
}
