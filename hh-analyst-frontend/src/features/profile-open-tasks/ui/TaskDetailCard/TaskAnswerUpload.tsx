import { useRef } from 'react'
import { Box, Flex, Loader, Text } from '@hh.ru/magritte-ui'
import { ArrowDownLineOutlinedSize24 } from '@hh.ru/magritte-ui/icon'

import { ANSWER_ACCEPTED_EXTENSIONS, MAX_ANSWER_FILE_SIZE_MB } from '../../lib/taskAnswerValidation'
import type { TaskDetailFile, TaskKind } from '../../types'

import { TaskFileRow } from './TaskFileRow'

import './TaskAnswerUpload.scss'

type TaskAnswerUploadProps = {
  kind: TaskKind
  files: TaskDetailFile[]
  isUploading: boolean
  deletingId: number | null
  onUpload: (file: File) => void
  onDelete: (fileId: number) => void
}

export function TaskAnswerUpload({
  kind,
  files,
  isUploading,
  deletingId,
  onUpload,
  onDelete,
}: TaskAnswerUploadProps) {
  const inputRef = useRef<HTMLInputElement>(null)
  const acceptedExtensions = ANSWER_ACCEPTED_EXTENSIONS[kind]
  const acceptedExtensionsHint = acceptedExtensions
    .map((ext) => ext.slice(1).toUpperCase())
    .join(' / ')

  const handleUploadClick = () => {
    inputRef.current?.click()
  }

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    e.target.value = ''

    if (!file) {
      return
    }

    onUpload(file)
  }

  return (
    <Flex direction="column" gap={20}>
      <Text typography="title-4-semibold" style="secondary">
        Ответ на задание
      </Text>

      <Box className="task-answer-upload__dropzone" onClick={handleUploadClick}>
        <input
          ref={inputRef}
          type="file"
          accept={acceptedExtensions.join(',')}
          className="task-answer-upload__input"
          onChange={handleFileChange}
          disabled={isUploading}
        />
        <Flex direction="column" align="center" gap={8}>
          {isUploading ? (
            <Loader size={24} aria-label="Загрузка файла" />
          ) : (
            <ArrowDownLineOutlinedSize24 initialColor="secondary" />
          )}
          <Text typography="label-1-regular">Прикрепить файл</Text>
          <Text typography="label-2-regular" style="secondary">
            {acceptedExtensionsHint} &nbsp; до {MAX_ANSWER_FILE_SIZE_MB} мб
          </Text>
        </Flex>
      </Box>

      {files.length > 0 ? (
        <Flex direction="column">
          {files.map((file) => (
            <TaskFileRow
              key={file.id}
              file={file}
              isDeleting={deletingId === file.id}
              onDelete={onDelete}
            />
          ))}
        </Flex>
      ) : null}
    </Flex>
  )
}
