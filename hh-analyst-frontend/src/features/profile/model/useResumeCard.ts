import { useEffect, useState } from 'react'

import { deleteCv, getCvList, uploadCv } from '../api/cv.api'
import { getFileValidationError, getUploadErrorMessage } from '../lib/cvValidation'
import type { CvFile } from '../types'

import { getErrorMessage } from '@/shared/lib/errors'
import type { FileId } from '@/shared/types/ids'

export function useResumeCard() {
  const [files, setFiles] = useState<CvFile[]>([])
  const [isListLoading, setIsListLoading] = useState(true)
  const [isUploading, setIsUploading] = useState(false)
  const [deletingId, setDeletingId] = useState<FileId | null>(null)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    void getCvList()
      .then(setFiles)
      .catch((requestError: unknown) => {
        setError(getErrorMessage(requestError, 'Не удалось загрузить список файлов.'))
      })
      .finally(() => {
        setIsListLoading(false)
      })
  }, [])

  const handleUpload = async (file: File): Promise<void> => {
    const validationError = getFileValidationError(file, files.length)

    if (validationError) {
      setError(validationError)
      return
    }

    setError(null)
    setIsUploading(true)

    try {
      const uploaded = await uploadCv(file)
      setFiles((prev) => [...prev, uploaded])
    } catch (apiError) {
      setError(getUploadErrorMessage(apiError))
    } finally {
      setIsUploading(false)
    }
  }

  const handleDelete = async (id: FileId): Promise<void> => {
    setError(null)
    setDeletingId(id)

    try {
      await deleteCv(id)
      setFiles((prev) => prev.filter((f) => f.id !== id))
    } catch (requestError) {
      setError(getErrorMessage(requestError, 'Не удалось удалить файл. Попробуйте ещё раз.'))
    } finally {
      setDeletingId(null)
    }
  }

  return {
    files,
    isListLoading,
    isUploading,
    deletingId,
    error,
    handleUpload: (file: File) => {
      void handleUpload(file)
    },
    handleDelete: (id: FileId) => {
      void handleDelete(id)
    },
  }
}
