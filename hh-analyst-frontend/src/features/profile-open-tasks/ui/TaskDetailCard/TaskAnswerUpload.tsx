import { Flex, Text } from '@hh.ru/magritte-ui'

import { getStagedFileKey } from '../../lib/answerFiles'
import { ANSWER_ACCEPT, ANSWER_UPLOAD_HINT } from '../../lib/taskAnswerValidation'
import type { AnswerFile, TaskKind } from '../../types'

import type { FileId } from '@/shared/types/ids'
import { FileItem } from '@/shared/ui/FileItem'
import { FileUpload } from '@/shared/ui/FileUpload'

type TaskAnswerUploadProps = {
  kind: TaskKind
  existingFiles: AnswerFile[]
  stagedFiles: File[]
  isSaving: boolean
  isReadOnly: boolean
  onAddFiles: (files: File[]) => void
  onRemoveExistingFile: (fileId: FileId) => void
  onRemoveStagedFile: (file: File) => void
}

export function TaskAnswerUpload({
  kind,
  existingFiles,
  stagedFiles,
  isSaving,
  isReadOnly,
  onAddFiles,
  onRemoveExistingFile,
  onRemoveStagedFile,
}: TaskAnswerUploadProps) {
  const isEditingDisabled = isReadOnly || isSaving

  return (
    <Flex direction="column" gap={20}>
      <Text typography="title-4-semibold" style="secondary">
        Ответ на задание
      </Text>

      {isReadOnly ? (
        <Text style="secondary">Задание отправлено на проверку, изменить ответ уже нельзя.</Text>
      ) : (
        <FileUpload
          accept={ANSWER_ACCEPT[kind]}
          hint={ANSWER_UPLOAD_HINT[kind]}
          disabled={isSaving}
          onFilesSelected={onAddFiles}
        />
      )}

      {existingFiles.length > 0 || stagedFiles.length > 0 ? (
        <Flex direction="column">
          {existingFiles.map((file) => (
            <FileItem
              key={file.id}
              file={{ name: file.originalName, url: file.url }}
              {...(isEditingDisabled
                ? {}
                : {
                    onDelete: () => {
                      onRemoveExistingFile(file.id)
                    },
                  })}
            />
          ))}
          {stagedFiles.map((file) => (
            <FileItem
              key={getStagedFileKey(file)}
              file={{ name: file.name, sizeBytes: file.size }}
              {...(isEditingDisabled
                ? {}
                : {
                    onDelete: () => {
                      onRemoveStagedFile(file)
                    },
                  })}
            />
          ))}
        </Flex>
      ) : null}
    </Flex>
  )
}
