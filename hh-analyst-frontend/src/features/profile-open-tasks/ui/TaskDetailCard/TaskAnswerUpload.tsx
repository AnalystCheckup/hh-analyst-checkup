import { Flex, Text } from '@hh.ru/magritte-ui'

import { ANSWER_ACCEPT, ANSWER_UPLOAD_HINT } from '../../lib/taskAnswerValidation'
import type { TaskDetailFile, TaskKind } from '../../types'

import type { FileId } from '@/shared/types/ids'
import { FileItem } from '@/shared/ui/FileItem'
import { FileUpload } from '@/shared/ui/FileUpload'

type TaskAnswerUploadProps = {
  kind: TaskKind
  files: TaskDetailFile[]
  isUploading: boolean
  deletingId: FileId | null
  onUpload: (file: File) => void
  onDelete: (fileId: FileId) => void
}

export function TaskAnswerUpload({
  kind,
  files,
  isUploading,
  deletingId,
  onUpload,
  onDelete,
}: TaskAnswerUploadProps) {
  return (
    <Flex direction="column" gap={20}>
      <Text typography="title-4-semibold" style="secondary">
        Ответ на задание
      </Text>

      <FileUpload
        accept={ANSWER_ACCEPT[kind]}
        hint={ANSWER_UPLOAD_HINT[kind]}
        isLoading={isUploading}
        disabled={isUploading}
        onFilesSelected={([file]) => {
          if (file) {
            onUpload(file)
          }
        }}
      />

      {files.length > 0 ? (
        <Flex direction="column">
          {files.map((file) => (
            <FileItem
              key={file.id}
              file={{ name: file.originalName, sizeBytes: file.sizeBytes, url: file.url }}
              isDeleting={deletingId === file.id}
              onDelete={() => {
                onDelete(file.id)
              }}
            />
          ))}
        </Flex>
      ) : null}
    </Flex>
  )
}
