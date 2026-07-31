import { Flex, ProgressBar, Text } from '@hh.ru/magritte-ui'

import type { OpenTaskStepProps } from '../../../model/openTaskTypes'
import { getTaskFileKey, useTaskFilesSelection } from '../../../model/taskFilesSelection'

import './TaskFilesStep.scss'

import { getFileAccept, TASK_MATERIAL_FILE_POLICY } from '@/shared/lib/files'
import { FileItem } from '@/shared/ui/FileItem'
import { FileUpload } from '@/shared/ui/FileUpload'

export function TaskFilesStep({
  values,
  attachedFiles = [],
  isAttachedFilesLoading = false,
  deletingAttachedFileIds = [],
  attachedFilesError = null,
  fileUploadProgress = null,
  onDeleteAttachedFile,
  showFileEmptyStates = false,
  onChange,
}: OpenTaskStepProps) {
  const { addFiles, error, handleRemoveFile } = useTaskFilesSelection({ values, onChange })
  const isUploadingFiles = fileUploadProgress !== null

  return (
    <Flex direction="column" gap={24} className="task-files-step">
      <Text typography="label-1-regular">Файлы</Text>

      <FileUpload
        accept={getFileAccept(TASK_MATERIAL_FILE_POLICY)}
        hint={TASK_MATERIAL_FILE_POLICY.hint}
        label="Прикрепить файлы"
        multiple
        onFilesSelected={addFiles}
      />

      {error ? (
        <Text color="negative" typography="label-2-regular" aria-live="polite">
          {error}
        </Text>
      ) : null}

      {values.files.length > 0 ? (
        <Flex direction="column" gap={12}>
          <Flex direction="column" gap={8}>
            <Text typography="subtitle-2-semibold">
              Будут загружены после сохранения: {values.files.length}
            </Text>

            {isUploadingFiles && (
              <Flex direction="column" gap={6} className="task-files-step__progress">
                <ProgressBar
                  progress={fileUploadProgress}
                  max={100}
                  style="accent"
                  aria-label="Прогресс загрузки файлов"
                />
                <Text color="secondary" typography="label-2-regular">
                  Загружаем файлы: {fileUploadProgress}%
                </Text>
              </Flex>
            )}
          </Flex>

          <Flex direction="column" gap={0} className="file-list">
            {values.files.map((file) => (
              <FileItem
                key={getTaskFileKey(file)}
                file={{ name: file.name, sizeBytes: file.size }}
                onDelete={() => {
                  handleRemoveFile(file)
                }}
              />
            ))}
          </Flex>
        </Flex>
      ) : showFileEmptyStates ? (
        <Text color="secondary" typography="label-2-regular">
          Новые файлы пока не выбраны.
        </Text>
      ) : null}

      {showFileEmptyStates && (
        <Flex direction="column" gap={8}>
          {!isAttachedFilesLoading && !attachedFilesError && attachedFiles.length > 0 && (
            <Text typography="subtitle-2-semibold">Уже прикреплены</Text>
          )}

          {isAttachedFilesLoading && (
            <Text color="secondary" typography="label-2-regular">
              Загружаем файлы...
            </Text>
          )}

          {!isAttachedFilesLoading && attachedFilesError && (
            <Text color="negative" typography="label-2-regular">
              {attachedFilesError}
            </Text>
          )}

          {!isAttachedFilesLoading && !attachedFilesError && attachedFiles.length === 0 && (
            <Text color="secondary" typography="label-2-regular">
              К черновику пока не прикреплены файлы.
            </Text>
          )}

          {!isAttachedFilesLoading && !attachedFilesError && attachedFiles.length > 0 && (
            <Flex direction="column" gap={0} className="file-list">
              {attachedFiles.map((file) => (
                <FileItem
                  key={file.id}
                  file={{ name: file.originalName, sizeBytes: file.sizeBytes, url: file.url }}
                  isDeleting={deletingAttachedFileIds.includes(file.id)}
                  {...(onDeleteAttachedFile
                    ? {
                        onDelete: () => {
                          onDeleteAttachedFile(file.id)
                        },
                      }
                    : {})}
                />
              ))}
            </Flex>
          )}
        </Flex>
      )}
    </Flex>
  )
}
