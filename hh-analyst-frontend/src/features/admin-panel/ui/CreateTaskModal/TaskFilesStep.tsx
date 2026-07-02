import { Box, Flex, ProgressBar, Text } from '@hh.ru/magritte-ui'
import { ArrowDownLineOutlinedSize24 } from '@hh.ru/magritte-ui/icon'

import type { OpenTaskStepProps } from '../../model/openTaskTypes'
import { getTaskFileKey, useTaskFilesSelection } from '../../model/taskFilesSelection'
import { PendingTaskFileItem, TaskFileItem } from '../TaskFiles'

import './TaskFilesStep.scss'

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
  const {
    inputRef,
    isDragging,
    handleFileChange,
    handleRemoveFile,
    handleUploadClick,
    handleDragOver,
    handleDragLeave,
    handleDrop,
  } = useTaskFilesSelection({ values, onChange })
  const isUploadingFiles = fileUploadProgress !== null

  return (
    <Flex direction="column" gap={24} className="task-files-step">
      <Text typography="label-1-regular">Файлы</Text>

      <input
        ref={inputRef}
        type="file"
        multiple
        className="task-files-step__input"
        onChange={handleFileChange}
      />

      <Box
        className={`task-files-step__upload${isDragging ? ' task-files-step__upload_dragging' : ''}`}
        onClick={handleUploadClick}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
      >
        <Flex direction="column" align="center" gap={8}>
          <ArrowDownLineOutlinedSize24 initialColor="secondary" />
          <Text typography="label-1-regular">Прикрепить файлы</Text>
        </Flex>
      </Box>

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

          <Flex direction="column" gap={0} className="task-files-list">
            {values.files.map((file) => (
              <PendingTaskFileItem
                key={getTaskFileKey(file)}
                file={file}
                onDelete={handleRemoveFile}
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
            <Flex direction="column" gap={0} className="task-files-list">
              {attachedFiles.map((file) => (
                <TaskFileItem
                  key={file.id}
                  file={file}
                  isDeleting={deletingAttachedFileIds.includes(file.id)}
                  onDelete={onDeleteAttachedFile}
                />
              ))}
            </Flex>
          )}
        </Flex>
      )}
    </Flex>
  )
}
