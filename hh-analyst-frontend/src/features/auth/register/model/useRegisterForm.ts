import { useState } from 'react'
import { useNavigate } from 'react-router'

import { completeRegister } from '../api/register.api'
import { getRegisterValidationError, normalizeRegisterValues } from '../lib/registerForm'
import type { RegisterFormValues } from '../types'

import { useAppDispatch } from '@/app/store'
import { fetchSessionUser, setSessionUser } from '@/entities/session'
import { profileApi } from '@/features/auth/magic-link/api/profile-api'
import { getErrorMessage } from '@/shared/lib/errors'

export function useRegisterForm() {
  const dispatch = useAppDispatch()

  const [surname, setSurname] = useState<string>('')
  const [middleName, setMiddleName] = useState<string>('')
  const [name, setName] = useState<string>('')

  const [withoutMiddleName, setWithoutMiddleName] = useState<boolean>(false)

  const [error, setError] = useState<string | null>(null)
  const [confirmationValues, setConfirmationValues] = useState<RegisterFormValues | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)

  const navigate = useNavigate()

  const submitConfirmedValues = async (values: RegisterFormValues): Promise<void> => {
    setError(null)
    setIsSubmitting(true)

    try {
      await completeRegister(values)
      const freshUser = await fetchSessionUser()

      void dispatch(profileApi.util.upsertQueryData('getProfile', undefined, freshUser))
      dispatch(setSessionUser(freshUser))

      void navigate('/profile')
    } catch (requestError) {
      setError(getErrorMessage(requestError, 'Не удалось сохранить данные. Попробуйте ещё раз.'))
    } finally {
      setIsSubmitting(false)
      setConfirmationValues(null)
    }
  }

  const submit = (): void => {
    const values: RegisterFormValues = normalizeRegisterValues({
      name,
      surname,
      middleName: withoutMiddleName ? null : middleName,
    })
    const validationError: string | null = getRegisterValidationError(values)

    if (validationError) {
      setError(validationError)
      return
    }

    setError(null)
    setConfirmationValues(values)
  }

  const confirmSubmit = (): void => {
    if (confirmationValues) {
      void submitConfirmedValues(confirmationValues)
    }
  }

  const cancelSubmit = (): void => {
    if (!isSubmitting) {
      setConfirmationValues(null)
    }
  }

  return {
    error,
    confirmationValues,
    isSubmitting,
    name,
    setName,
    setSurname,
    middleName,
    setMiddleName,
    submit,
    confirmSubmit,
    cancelSubmit,
    surname,
    withoutMiddleName,
    setWithoutMiddleName,
  }
}
