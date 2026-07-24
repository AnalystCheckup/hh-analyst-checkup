import { useEffect, useState } from 'react'

import {
  deleteAnswerFile,
  getAssignedTasks,
  getTaskMaterials,
  uploadAnswerFile,
} from '../api/tasks.api'
import { getAnswerFileValidationError } from '../lib/taskAnswerValidation'
import { MOCK_TASK_DESCRIPTION, MOCK_TASK_META } from '../lib/taskView'
import type { TaskDetail, TaskKind } from '../types'

import type { AssignmentId, FileId } from '@/shared/types/ids'

export function useTaskDetail(assignmentId: AssignmentId) {
  const [detail, setDetail] = useState<TaskDetail | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [isUploading, setIsUploading] = useState(false)
  const [deletingId, setDeletingId] = useState<FileId | null>(null)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const loadDetail = async () => {
      const assignedTasks = await getAssignedTasks()
      const found = assignedTasks.find((item) => item.assignmentId === assignmentId)

      if (!found) {
        throw new Error(`Assignment ${assignmentId.toString()} not found`)
      }

      const kind: TaskKind = found.openTaskResponse.withCoding ? 'CODE' : 'WRITTEN'
      const materials = await getTaskMaterials(found.openTaskResponse.id)

      setDetail({
        assignmentId: found.assignmentId,
        taskId: found.openTaskResponse.id,
        kind,
        title: found.openTaskResponse.title,
        maxScore: found.openTaskResponse.maxScore,
        description: MOCK_TASK_DESCRIPTION[kind],
        meta: MOCK_TASK_META[kind],
        materials,
        answerFiles: [],
      })
    }

    void loadDetail()
      .catch(() => {
        setError('Не удалось загрузить задание.')
      })
      .finally(() => {
        setIsLoading(false)
      })
  }, [assignmentId])

  const handleUpload = async (file: File): Promise<void> => {
    if (!detail) {
      return
    }

    const validationError = getAnswerFileValidationError(file, detail.kind, detail.answerFiles)

    if (validationError) {
      setError(validationError)
      return
    }

    setError(null)
    setIsUploading(true)

    try {
      const uploaded = await uploadAnswerFile(detail.assignmentId, file)
      setDetail((prev) => (prev ? { ...prev, answerFiles: [...prev.answerFiles, uploaded] } : prev))
    } catch {
      setError('Не удалось загрузить файл. Попробуйте ещё раз.')
    } finally {
      setIsUploading(false)
    }
  }

  const handleDelete = async (fileId: FileId): Promise<void> => {
    if (!detail) {
      return
    }

    setError(null)
    setDeletingId(fileId)

    try {
      await deleteAnswerFile(detail.assignmentId, fileId)
      setDetail((prev) =>
        prev ? { ...prev, answerFiles: prev.answerFiles.filter((f) => f.id !== fileId) } : prev,
      )
    } catch {
      setError('Не удалось удалить файл. Попробуйте ещё раз.')
    } finally {
      setDeletingId(null)
    }
  }

  return {
    detail,
    isLoading,
    isUploading,
    deletingId,
    error,
    handleUpload: (file: File) => {
      void handleUpload(file)
    },
    handleDelete: (fileId: FileId) => {
      void handleDelete(fileId)
    },
  }
}
