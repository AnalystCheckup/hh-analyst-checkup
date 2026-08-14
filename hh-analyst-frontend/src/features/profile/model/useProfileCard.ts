import { useState } from 'react'

import { getUniversities, updateProfile } from '../api/profile.api'
import { getProfileValidationError, normalizeProfileValues } from '../lib/profileForm'
import type { University } from '../types'

import { useAppDispatch, useAppSelector } from '@/app/store'
import { fetchSessionUser, selectSessionUser, setSessionUser } from '@/entities/session'
import { profileApi } from '@/features/auth/magic-link/api/profile-api'
import { getErrorMessage } from '@/shared/lib/errors'
import type { UniversityId } from '@/shared/types/ids'

export function useProfileCard() {
  const dispatch = useAppDispatch()
  const user = useAppSelector(selectSessionUser)

  const [isEditing, setIsEditing] = useState(false)

  const [draftFirstName, setDraftFirstName] = useState('')
  const [draftLastName, setDraftLastName] = useState('')
  const [draftMiddleName, setDraftMiddleName] = useState('')
  const [draftBirthDate, setDraftBirthDate] = useState('')
  const [draftUniversityId, setDraftUniversityId] = useState<UniversityId | null>(null)

  const [error, setError] = useState<string | null>(null)
  const [saveError, setSaveError] = useState<string | null>(null)
  const [isSaving, setIsSaving] = useState(false)

  const [universities, setUniversities] = useState<University[]>([])
  const [isUniversitiesLoading, setIsUniversitiesLoading] = useState(false)
  const [universitiesError, setUniversitiesError] = useState<string | null>(null)

  const isNameLocked = Boolean(user?.firstName?.trim() && user.lastName?.trim())

  const loadUniversities = async (): Promise<void> => {
    setUniversitiesError(null)
    setIsUniversitiesLoading(true)

    try {
      const loadedUniversities = await getUniversities()
      setUniversities(loadedUniversities)
    } catch (requestError) {
      setUniversitiesError(
        getErrorMessage(requestError, 'Не удалось загрузить список вузов. Попробуйте ещё раз.'),
      )
    } finally {
      setIsUniversitiesLoading(false)
    }
  }

  const handleEditClick = () => {
    setDraftFirstName(user?.firstName ?? '')
    setDraftLastName(user?.lastName ?? '')
    setDraftMiddleName(user?.middleName ?? '')
    setDraftBirthDate(user?.birthDate ?? '')
    setDraftUniversityId(user?.universityId ?? null)

    setError(null)
    setSaveError(null)
    setUniversitiesError(null)
    setIsEditing(true)

    void loadUniversities()
  }

  const handleSave = async (): Promise<void> => {
    const values = normalizeProfileValues({
      firstName: isNameLocked ? (user?.firstName ?? '') : draftFirstName,
      lastName: isNameLocked ? (user?.lastName ?? '') : draftLastName,
      middleName: isNameLocked ? (user?.middleName ?? null) : draftMiddleName,
      birthDate: draftBirthDate,
      universityId: draftUniversityId,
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
    } catch (requestError) {
      setSaveError(
        getErrorMessage(requestError, 'Не удалось сохранить изменения. Попробуйте ещё раз.'),
      )
    } finally {
      setIsSaving(false)
    }
  }

  const handleCancel = () => {
    setError(null)
    setSaveError(null)
    setUniversitiesError(null)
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

    draftUniversityId,
    setDraftUniversityId,

    universities,
    isUniversitiesLoading,
    universitiesError,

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
