import { useState } from 'react'
import { isAxiosError } from 'axios'

import { createAdmin } from '../api/admins'
import { validateCreateAdmin } from '../lib/createAdminValidation'
import type { AdminUserResponse, CreateAdminRequest } from '../types'

type useCreateAdminFormProps = {
  onClose: () => void
  onSuccess: (admin: AdminUserResponse) => void
}

export function useCreateAdminForm({ onClose, onSuccess }: useCreateAdminFormProps) {
  const [email, setEmail] = useState('')
  const [firstName, setFirstName] = useState('')
  const [lastName, setLastName] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)

  const handleSubmit = async () => {
    if (isSubmitting) {
      return
    }

    const request: CreateAdminRequest = {
      email: email.trim().toLowerCase(),
      firstName: firstName.trim(),
      lastName: lastName.trim(),
      password,
    }
    const validationError = validateCreateAdmin(request)

    if (validationError) {
      setError(validationError)
      return
    }

    setError(null)
    setIsSubmitting(true)

    try {
      const createdAdmin = await createAdmin(request)
      onSuccess(createdAdmin)
      setEmail('')
      setFirstName('')
      setLastName('')
      setPassword('')
      onClose()
    } catch (apiError: unknown) {
      if (isAxiosError(apiError) && apiError.response?.status === 409) {
        setError('Пользователь с такой почтой уже существует')
      } else {
        setError('Не удалось создать администратора. Проверьте данные и попробуйте ещё раз')
      }
    } finally {
      setIsSubmitting(false)
    }
  }

  return {
    email,
    firstName,
    lastName,
    password,
    error,
    isSubmitting,
    setEmail,
    setFirstName,
    setLastName,
    setPassword,
    handleSubmit,
  }
}
