import { useCallback, useEffect, useState } from 'react'

import {
  createAnswer,
  deleteAnswer,
  getAnswerByAssignment,
  getAssignedOpenTask,
  updateAnswer,
} from '../api/tasks.api'
import { getStagedFileKey, mergeStagedFiles, toUploadableFile } from '../lib/answerFiles'
import { getTaskAnswerErrorMessage } from '../lib/getTaskAnswerErrorMessage'
import { getTaskDetailLoadErrorMessage } from '../lib/getTaskDetailLoadErrorMessage'
import { getAnswerFilesValidationError } from '../lib/taskAnswerValidation'
import type { TaskDetail, TaskKind } from '../types'

import type { FileId, TaskId } from '@/shared/types/ids'

export function useTaskDetail(taskId: TaskId) {
  const [detail, setDetail] = useState<TaskDetail | null>(null)
  const [removedFileIds, setRemovedFileIds] = useState<FileId[]>([])
  const [stagedFiles, setStagedFiles] = useState<File[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [isSaving, setIsSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const loadDetail = useCallback(async () => {
    setIsLoading(true)
    setError(null)
    setRemovedFileIds([])
    setStagedFiles([])

    try {
      const taskResponse = await getAssignedOpenTask(taskId)
      const kind: TaskKind = taskResponse.openTaskResponse.withCoding ? 'CODE' : 'WRITTEN'
      const answer = await getAnswerByAssignment(taskResponse.assignmentId)

      setDetail({
        assignmentId: taskResponse.assignmentId,
        taskId: taskResponse.openTaskResponse.id,
        kind,
        title: taskResponse.openTaskResponse.title,
        maxScore: taskResponse.openTaskResponse.maxScore,
        description: taskResponse.openTaskResponse.conditionText,
        materials: taskResponse.openTaskResponse.files,
        answerId: answer?.id ?? null,
        answerStatus: answer?.status ?? null,
        answerFiles: answer?.files ?? [],
      })
    } catch (requestError) {
      setDetail(null)
      setError(getTaskDetailLoadErrorMessage(requestError))
    } finally {
      setIsLoading(false)
    }
  }, [taskId])

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void loadDetail()
  }, [loadDetail])

  const isReadOnly = detail?.answerStatus === 'SUBMITTED'
  const existingFiles =
    detail?.answerFiles.filter((file) => !removedFileIds.includes(file.id)) ?? []
  const currentFilesCount = existingFiles.length + stagedFiles.length
  const hasPendingChanges = stagedFiles.length > 0 || removedFileIds.length > 0

  const handleAddFiles = (files: File[]): void => {
    if (!detail || isReadOnly || isSaving || files.length === 0) {
      return
    }

    const validationError = getAnswerFilesValidationError(files, detail.kind, currentFilesCount)

    if (validationError) {
      setError(validationError)
      return
    }

    setError(null)
    setStagedFiles((current) => mergeStagedFiles(current, files))
  }

  const handleRemoveExistingFile = (fileId: FileId): void => {
    if (isReadOnly || isSaving) {
      return
    }

    setError(null)
    setRemovedFileIds((current) => [...current, fileId])
  }

  const handleRemoveStagedFile = (file: File): void => {
    if (isReadOnly || isSaving) {
      return
    }

    const removedKey = getStagedFileKey(file)

    setError(null)
    setStagedFiles((current) => current.filter((item) => getStagedFileKey(item) !== removedKey))
  }

  const handleSave = async (): Promise<boolean> => {
    if (!detail || isReadOnly || isSaving) {
      return false
    }

    setIsSaving(true)
    setError(null)

    try {
      if (currentFilesCount === 0) {
        if (detail.answerId) {
          await deleteAnswer(detail.answerId)
        }

        setDetail((prev) =>
          prev ? { ...prev, answerId: null, answerStatus: null, answerFiles: [] } : prev,
        )
      } else {
        const restoredFiles = await Promise.all(existingFiles.map(toUploadableFile))
        const filesToSend = [...restoredFiles, ...stagedFiles]

        const answer = detail.answerId
          ? await updateAnswer(detail.assignmentId, filesToSend)
          : await createAnswer(detail.assignmentId, filesToSend)

        setDetail((prev) =>
          prev
            ? {
                ...prev,
                answerId: answer.id,
                answerStatus: answer.status,
                answerFiles: answer.files,
              }
            : prev,
        )
      }

      setRemovedFileIds([])
      setStagedFiles([])

      return true
    } catch (requestError) {
      setError(getTaskAnswerErrorMessage(requestError))

      return false
    } finally {
      setIsSaving(false)
    }
  }

  return {
    detail,
    existingFiles,
    stagedFiles,
    isLoading,
    isSaving,
    isReadOnly,
    hasPendingChanges,
    error,
    handleAddFiles,
    handleRemoveExistingFile,
    handleRemoveStagedFile,
    handleSave,
  }
}
