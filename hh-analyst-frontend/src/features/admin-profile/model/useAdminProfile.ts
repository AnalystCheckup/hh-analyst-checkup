import { useState } from 'react'

import { validateAdminProfile } from '../lib/validation'

import { useAppDispatch, useAppSelector } from '@/app/store'
import { fetchSessionUser, selectSessionUser, setSessionUser } from '@/entities/session'
import { profileApi } from '@/features/auth/magic-link/api/profile-api'
import { updateProfile } from '@/features/profile/api/profile.api'
import { getErrorMessage } from '@/shared/lib/errors'

export function useAdminProfile() {
  const dispatch = useAppDispatch()
  const user = useAppSelector(selectSessionUser)
  const [draftFirstName, setFirstName] = useState<string | null>(null)
  const [draftLastName, setLastName] = useState<string | null>(null)
  const [password, setPassword] = useState('')
  const [passwordConfirmation, setPasswordConfirmation] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState<string | null>(null)
  const [isSaving, setIsSaving] = useState(false)
  const firstName = draftFirstName ?? user?.firstName ?? ''
  const lastName = draftLastName ?? user?.lastName ?? ''

  const save = async () => {
    const validationError = validateAdminProfile(
      firstName,
      lastName,
      password,
      passwordConfirmation,
    )
    if (validationError) {
      setError(validationError)
      return
    }

    setError(null)
    setSuccess(null)
    setIsSaving(true)
    try {
      await updateProfile({
        firstName: firstName.trim(),
        lastName: lastName.trim(),
        ...(password ? { password } : {}),
      })
      const freshUser = await fetchSessionUser()
      void dispatch(profileApi.util.upsertQueryData('getProfile', undefined, freshUser))
      dispatch(setSessionUser(freshUser))
      setFirstName(freshUser.firstName ?? '')
      setLastName(freshUser.lastName ?? '')
      setPassword('')
      setPasswordConfirmation('')
      setSuccess('Изменения сохранены')
    } catch (requestError) {
      setError(getErrorMessage(requestError, 'Не удалось сохранить профиль. Попробуйте ещё раз.'))
    } finally {
      setIsSaving(false)
    }
  }

  return {
    user,
    firstName,
    setFirstName,
    lastName,
    setLastName,
    password,
    setPassword,
    passwordConfirmation,
    setPasswordConfirmation,
    error,
    success,
    isSaving,
    save: () => void save(),
  }
}
