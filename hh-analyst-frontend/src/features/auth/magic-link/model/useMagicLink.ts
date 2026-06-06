import { useEffect, useRef } from 'react'
import { useNavigate, useSearchParams } from 'react-router'

import { completeMagicLink } from '../api/magic-link.api'

export function useMagicLink() {
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()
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
        void navigate('/', { replace: true })
      } catch {
        void navigate('/401', { replace: true })
      }
    }

    void authorize()
  }, [navigate, searchParams])
}
