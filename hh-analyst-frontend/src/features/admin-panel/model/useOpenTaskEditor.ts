import { useEffect, useState } from 'react'

import { deleteTaskFiles, fetchTaskFiles } from '../api/taskFiles'
import { getDetailedTask } from '../api/tasks'
import type { DetailedTask, FileResponse, Task } from '../types'

import {
  getOpenTaskFormValuesFromDetailedTask,
  OPEN_TASK_FORM_INITIAL_VALUES,
} from './openTaskForm'
import type {
  OpenTaskFormPatch,
  OpenTaskFormValues,
  OpenTaskValidationErrors,
} from './openTaskTypes'
import { validateOpenTaskForPublish, validateOpenTaskForSave } from './openTaskValidation'

import { getErrorMessage } from '@/shared/lib/errors'
import type { FileId, TaskId } from '@/shared/types/ids'

type UseOpenTaskEditorParams = {
  isOpen: boolean
  task: Task | null
  onSave: (taskId: TaskId, values: OpenTaskFormValues) => Promise<DetailedTask>
  onPublish: (taskId: TaskId, values: OpenTaskFormValues) => Promise<DetailedTask>
}

export function useOpenTaskEditor({ isOpen, task, onSave, onPublish }: UseOpenTaskEditorParams) {
  const [detailedTask, setDetailedTask] = useState<DetailedTask | null>(null)
  const [values, setValues] = useState<OpenTaskFormValues>(OPEN_TASK_FORM_INITIAL_VALUES)
  const [errors, setErrors] = useState<OpenTaskValidationErrors>({})
  const [submitMessage, setSubmitMessage] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [loadError, setLoadError] = useState<string | null>(null)
  const [files, setFiles] = useState<FileResponse[]>([])
  const [isFilesLoading, setIsFilesLoading] = useState(false)
  const [filesError, setFilesError] = useState<string | null>(null)
  const [deletingFileIds, setDeletingFileIds] = useState<FileId[]>([])

  useEffect(() => {
    if (!isOpen || !task) {
      return undefined
    }

    let mounted = true

    const resetFormState = () => {
      setDetailedTask(null)
      setValues(OPEN_TASK_FORM_INITIAL_VALUES)
      setErrors({})
      setSubmitMessage(null)
      setLoadError(null)
      setFiles([])
      setFilesError(null)
      setDeletingFileIds([])
    }

    const loadTaskFiles = async (taskId: TaskId) => {
      try {
        setIsFilesLoading(true)

        if (mounted) {
          setFiles(await fetchTaskFiles(taskId))
        }
      } catch (requestError) {
        if (mounted) {
          setFilesError(getErrorMessage(requestError, 'Не удалось загрузить файлы задания.'))
        }
      } finally {
        if (mounted) {
          setIsFilesLoading(false)
        }
      }
    }

    const loadTask = async () => {
      resetFormState()

      try {
        setIsLoading(true)

        const data: DetailedTask = await getDetailedTask(task.id)
        const nextValues: OpenTaskFormValues = getOpenTaskFormValuesFromDetailedTask(data)

        if (mounted) {
          setDetailedTask(data)
          setValues(nextValues)
        }

        void loadTaskFiles(data.id)
      } catch (requestError) {
        if (mounted) {
          setLoadError(
            getErrorMessage(
              requestError,
              'Не удалось загрузить данные задания. Попробуйте закрыть и открыть задачу еще раз.',
            ),
          )
        }
      } finally {
        if (mounted) {
          setIsLoading(false)
        }
      }
    }

    void loadTask()

    return () => {
      mounted = false
    }
  }, [isOpen, task])

  const handleChange = (patch: OpenTaskFormPatch) => {
    setValues((currentValues) => ({ ...currentValues, ...patch }))
    setErrors({})
    setSubmitMessage(null)
  }

  const deleteAttachedFile = async (fileId: FileId): Promise<void> => {
    if (!detailedTask) {
      return
    }

    try {
      setFilesError(null)
      setDeletingFileIds((currentIds) => [...currentIds, fileId])
      await deleteTaskFiles(detailedTask.id, fileId)
      setFiles((currentFiles) => currentFiles.filter((file) => file.id !== fileId))
    } catch (requestError) {
      setFilesError(getErrorMessage(requestError, 'Не удалось удалить файл. Попробуйте еще раз.'))
    } finally {
      setDeletingFileIds((currentIds) => currentIds.filter((id) => id !== fileId))
    }
  }

  const save = async (): Promise<boolean> => {
    if (!detailedTask) {
      return false
    }

    const validation = validateOpenTaskForSave(values)

    if (!validation.isValid) {
      setErrors(validation.errors)
      setSubmitMessage(validation.message)
      return false
    }

    setSubmitMessage(null)
    try {
      await onSave(detailedTask.id, values)
      return true
    } catch (requestError) {
      setSubmitMessage(getErrorMessage(requestError, 'Не удалось сохранить задание.'))
      return false
    }
  }

  const publish = async (): Promise<DetailedTask | null> => {
    if (!detailedTask) {
      return null
    }

    const validation = validateOpenTaskForPublish(values)

    if (!validation.isValid) {
      setErrors(validation.errors)
      setSubmitMessage(validation.message)
      return null
    }

    setSubmitMessage(null)
    try {
      return await onPublish(detailedTask.id, values)
    } catch (requestError) {
      setSubmitMessage(getErrorMessage(requestError, 'Не удалось опубликовать задание.'))
      return null
    }
  }

  const canEdit = task?.status === 'DRAFT'
  const isTaskReady = Boolean(!isLoading && !loadError && detailedTask)
  const isFormReady = canEdit && isTaskReady

  return {
    detailedTask,
    files,
    values,
    errors,
    submitMessage,
    isLoading,
    loadError,
    isFilesLoading,
    filesError,
    deletingFileIds,
    canEdit,
    isTaskReady,
    isFormReady,
    handleChange,
    deleteAttachedFile,
    save,
    publish,
  }
}
