import { useState } from 'react'

import { updateProfile } from '../api/profile.api'
import { getProfileValidationError, normalizeProfileValues } from '../lib/profileForm'

import { useAppDispatch, useAppSelector } from '@/app/store'
import { fetchSessionUser, selectSessionUser, setSessionUser } from '@/entities/session'
import { profileApi } from '@/features/auth/magic-link/api/profile-api'

export function useProfileCard() {
  const dispatch = useAppDispatch()
  const user = useAppSelector(selectSessionUser)

  const [isEditing, setIsEditing] = useState(false)
  const [draftFirstName, setDraftFirstName] = useState('')
  const [draftLastName, setDraftLastName] = useState('')
  const [draftMiddleName, setDraftMiddleName] = useState('')
  const [draftBirthDate, setDraftBirthDate] = useState('')
  const [draftUniversity, setDraftUniversity] = useState('')

  const [error, setError] = useState<string | null>(null)
  const [saveError, setSaveError] = useState<string | null>(null)
  const [isSaving, setIsSaving] = useState(false)

  const isNameLocked = Boolean(user?.firstName?.trim() && user.lastName?.trim())

  const handleEditClick = () => {
    setDraftFirstName(user?.firstName ?? '')
    setDraftLastName(user?.lastName ?? '')
    setDraftMiddleName(user?.middleName ?? '')
    setDraftBirthDate(user?.birthDate ?? '')
    setDraftUniversity(user?.university ?? '')
    setError(null)
    setSaveError(null)
    setIsEditing(true)
  }

  const handleSave = async (): Promise<void> => {
    const values = normalizeProfileValues({
      firstName: isNameLocked ? (user?.firstName ?? '') : draftFirstName,
      lastName: isNameLocked ? (user?.lastName ?? '') : draftLastName,
      middleName: isNameLocked ? (user?.middleName ?? null) : draftMiddleName,
      birthDate: draftBirthDate,
      university: draftUniversity,
    })
    const validationError = getProfileValidationError(values)

    if (validationError) {
      setError(validationError)
      return
    }

    if (!user) {
      return
    }

    setError(null)
    setSaveError(null)
    setIsSaving(true)

    try {
      await updateProfile(values)

      const freshUser = await fetchSessionUser()
      void dispatch(profileApi.util.upsertQueryData('getProfile', undefined, freshUser))
      dispatch(setSessionUser(freshUser))

      setIsEditing(false)
    } catch {
      setSaveError('Не удалось сохранить изменения. Попробуйте ещё раз.')
    } finally {
      setIsSaving(false)
    }
  }

  const handleCancel = () => {
    setError(null)
    setSaveError(null)
    setIsEditing(false)
  }

  return {
    user,
    isEditing,
    isNameLocked,
    draftFirstName,
    setDraftFirstName,
    draftLastName,
    setDraftLastName,
    draftMiddleName,
    setDraftMiddleName,
    draftBirthDate,
    setDraftBirthDate,
    draftUniversity,
    setDraftUniversity,
    error,
    saveError,
    isSaving,
    handleEditClick,
    handleSave: () => {
      void handleSave()
    },
    handleCancel,
  }
}
