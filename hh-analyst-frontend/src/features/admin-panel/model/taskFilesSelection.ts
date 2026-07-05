import { type ChangeEvent, type DragEvent, useRef, useState } from 'react'

import type { OpenTaskFormValues } from './openTaskTypes'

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
  const inputRef = useRef<HTMLInputElement>(null)
  const [isDragging, setIsDragging] = useState(false)

  const addFiles = (nextFiles: File[]) => {
    if (nextFiles.length === 0) {
      return
    }

    onChange({
      ...values,
      files: mergeTaskFiles(values.files, nextFiles),
    })
  }

  const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    addFiles(Array.from(event.target.files ?? []))
    event.target.value = ''
  }

  const handleRemoveFile = (removedFile: File) => {
    const removedFileKey = getTaskFileKey(removedFile)

    onChange({
      ...values,
      files: values.files.filter((file) => getTaskFileKey(file) !== removedFileKey),
    })
  }

  const handleUploadClick = () => {
    inputRef.current?.click()
  }

  const handleDragOver = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault()
    setIsDragging(true)
  }

  const handleDragLeave = () => {
    setIsDragging(false)
  }

  const handleDrop = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault()
    setIsDragging(false)
    addFiles(Array.from(event.dataTransfer.files))
  }

  return {
    inputRef,
    isDragging,
    handleFileChange,
    handleRemoveFile,
    handleUploadClick,
    handleDragOver,
    handleDragLeave,
    handleDrop,
  }
}
