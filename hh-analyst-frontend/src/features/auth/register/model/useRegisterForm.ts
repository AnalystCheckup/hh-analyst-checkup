import { useState } from 'react'
import { useNavigate } from 'react-router'

import { completeRegister } from '../api/register.api'
import { getRegisterValidationError, normalizeRegisterValues } from '../lib/registerForm'
import type { RegisterFormValues } from '../types'

import { useAppDispatch } from '@/app/store'
import { setSessionUser } from '@/entities/session'

export function useRegisterForm() {
  const [surname, setSurname] = useState('')
  const [name, setName] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)

  const navigate = useNavigate()
  const dispatch = useAppDispatch()

  const setUser = (values: { name: string; surname: string }) => {
    dispatch(setSessionUser({ firstName: values.name, lastName: values.surname }))
  }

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
      setUser({ name: values.name, surname: values.surname })
      void navigate('/profile')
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
