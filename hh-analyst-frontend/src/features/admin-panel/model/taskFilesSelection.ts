import { useState } from 'react'

import type { OpenTaskFormValues } from './openTaskTypes'

import { TASK_MATERIAL_FILE_POLICY, validateFiles } from '@/shared/lib/files'

export const getTaskFileKey = (file: File) =>
  `${file.name}-${file.size.toString()}-${file.lastModified.toString()}`

export const mergeTaskFiles = (currentFiles: File[], nextFiles: File[]) => {
  const currentFileKeys = new Set(currentFiles.map(getTaskFileKey))

  return [
    ...currentFiles,
    ...nextFiles.filter((file) => !currentFileKeys.has(getTaskFileKey(file))),
  ]
}

type UseTaskFilesSelectionParams = {
  values: OpenTaskFormValues
  onChange: (values: OpenTaskFormValues) => void
}

export function useTaskFilesSelection({ values, onChange }: UseTaskFilesSelectionParams) {
  const [error, setError] = useState<string | null>(null)

  const addFiles = (nextFiles: File[]) => {
    if (nextFiles.length === 0) {
      return
    }

    const validationError = validateFiles(nextFiles, TASK_MATERIAL_FILE_POLICY)
    if (validationError) {
      setError(validationError)
      return
    }

    setError(null)
    onChange({
      ...values,
      files: mergeTaskFiles(values.files, nextFiles),
    })
  }

  const handleRemoveFile = (removedFile: File) => {
    const removedFileKey = getTaskFileKey(removedFile)

    onChange({
      ...values,
      files: values.files.filter((file) => getTaskFileKey(file) !== removedFileKey),
    })
  }

  return {
    addFiles,
    error,
    handleRemoveFile,
  }
}
