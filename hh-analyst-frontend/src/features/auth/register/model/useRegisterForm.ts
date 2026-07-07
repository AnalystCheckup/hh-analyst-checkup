import { useState } from 'react'
import { useNavigate } from 'react-router'

import { completeRegister } from '../api/register.api'
import { getRegisterValidationError, normalizeRegisterValues } from '../lib/registerForm'
import type { RegisterFormValues } from '../types'

import { useAppDispatch } from '@/app/store'
import { setSessionUser } from '@/entities/session'
import { profileApi } from '@/features/auth/magic-link/api/profile-api'
import { apiRequest } from '@/shared/api'

export function useRegisterForm() {
  const dispatch = useAppDispatch()

  const [surname, setSurname] = useState('')
  const [name, setName] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)

  const navigate = useNavigate()

  const submit = async (): Promise<void> => {
    const values: RegisterFormValues = normalizeRegisterValues({ name, surname })
    const validationError: string | null = getRegisterValidationError(values)

    if (validationError) {
      setError(validationError)
      return
    }

    setError(null)
    setIsSubmitting(true)

    try {
      await completeRegister(values)
      const freshUser = await apiRequest<Parameters<typeof setSessionUser>[0]>({
        method: 'GET',
        url: '/profile',
      })

      void dispatch(profileApi.util.upsertQueryData('getProfile', undefined, freshUser))
      dispatch(setSessionUser(freshUser))

      void navigate('/profile')
    } catch {
      setError('Не удалось сохранить данные. Попробуйте ещё раз.')
    } finally {
      setIsSubmitting(false)
    }
  }

  return {
    error,
    isSubmitting,
    name,
    setName,
    setSurname,
    submit,
    surname,
  }
}
