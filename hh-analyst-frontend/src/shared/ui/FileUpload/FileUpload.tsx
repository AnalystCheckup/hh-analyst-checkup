import { type ChangeEvent, type DragEvent, useRef, useState } from 'react'
import { Flex, Loader, Text } from '@hh.ru/magritte-ui'
import { ArrowDownLineOutlinedSize24 } from '@hh.ru/magritte-ui/icon'

import './FileUpload.scss'

type FileUploadProps = {
  accept: string
  hint: string
  onFilesSelected: (files: File[]) => void
  disabled?: boolean
  isLoading?: boolean
  label?: string
  multiple?: boolean
}

export function FileUpload({
  accept,
  hint,
  onFilesSelected,
  disabled = false,
  isLoading = false,
  label = 'Прикрепить файл',
  multiple = false,
}: FileUploadProps) {
  const inputRef = useRef<HTMLInputElement>(null)
  const [isDragging, setIsDragging] = useState(false)

  const selectFiles = (files: File[]) => {
    if (!disabled && files.length > 0) {
      onFilesSelected(multiple ? files : files.slice(0, 1))
    }
  }

  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    selectFiles(Array.from(event.target.files ?? []))
    event.target.value = ''
  }

  const handleDrop = (event: DragEvent<HTMLButtonElement>) => {
    event.preventDefault()
    setIsDragging(false)
    selectFiles(Array.from(event.dataTransfer.files))
  }

  return (
    <>
      <input
        ref={inputRef}
        type="file"
        aria-label={`Выбрать файлы: ${label}`}
        accept={accept}
        multiple={multiple}
        className="file-upload__input"
        onChange={handleChange}
        disabled={disabled}
      />
      <button
        type="button"
        className={`file-upload${isDragging ? ' file-upload_dragging' : ''}`}
        onClick={() => {
          inputRef.current?.click()
        }}
        onDragOver={(event) => {
          event.preventDefault()
          setIsDragging(true)
        }}
        onDragLeave={() => {
          setIsDragging(false)
        }}
        onDrop={handleDrop}
        disabled={disabled}
      >
        <Flex direction="column" align="center" gap={8}>
          {isLoading ? (
            <Loader size={24} aria-label="Загрузка файла" />
          ) : (
            <ArrowDownLineOutlinedSize24 initialColor="secondary" />
          )}
          <Text typography="label-1-regular">{label}</Text>
          <Text typography="label-2-regular" style="secondary">
            {hint}
          </Text>
        </Flex>
      </button>
    </>
  )
}
