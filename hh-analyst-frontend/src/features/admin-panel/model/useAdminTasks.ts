import { useEffect, useMemo, useState } from 'react'

import {
  createAndPublishOpenTask,
  editOpenTaskWithFiles,
  getTasks,
  getTestTasks,
  publishOpenTask,
  saveOpenTaskWithFiles,
} from '../api/tasks'
import type {
  DetailedTask,
  DetailedTestTask,
  Task,
  TaskFilters,
  TaskListItem,
  TestTask,
  Type,
} from '../types'

import {
  getPublishOpenTaskValues,
  getSaveOpenTaskRequest,
  getTaskFilesForUpload,
} from './openTaskForm'
import type { OpenTaskFormValues } from './openTaskTypes'

import { getErrorMessage } from '@/shared/lib/errors'
import type { TaskId } from '@/shared/types/ids'

export type UseAdminTasksResult = {
  tasks: TaskListItem[]
  isLoading: boolean
  loadError: string | null
  isSaving: boolean
  isPublishing: boolean
  fileUploadProgress: number | null
  createDraftTask: (values: OpenTaskFormValues) => Promise<DetailedTask>
  publishNewTask: (values: OpenTaskFormValues) => Promise<DetailedTask>
  updateDraftTask: (taskId: TaskId, values: OpenTaskFormValues) => Promise<DetailedTask>
  publishDraftTask: (taskId: TaskId, values: OpenTaskFormValues) => Promise<DetailedTask>
  applyTaskUpdate: (task: Task) => void
  addTestTask: (task: DetailedTestTask) => void
  applyTestTaskUpdate: (task: DetailedTestTask) => void
}

const toOpenTaskListItem = (task: Task): TaskListItem => ({ ...task, type: 'OPEN' })
const toTestTaskListItem = (task: TestTask): TaskListItem => ({ ...task, type: 'MCQ' })

export function useAdminTasks(taskType: Type, filters: TaskFilters): UseAdminTasksResult {
  const [tasks, setTasks] = useState<TaskListItem[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [loadError, setLoadError] = useState<string | null>(null)
  const [isSaving, setIsSaving] = useState(false)
  const [isPublishing, setIsPublishing] = useState(false)
  const [fileUploadProgress, setFileUploadProgress] = useState<number | null>(null)

  const { type, title, status, sortDirection, maxScoreFrom } = filters

  const withCoding = filters.type === 'OPEN' ? filters.withCoding : undefined
  const isMultiple = filters.type === 'MCQ' ? filters.isMultiple : undefined

  const requestFilters = useMemo<TaskFilters>(() => {
    const commonFilters = {
      ...(title !== undefined && { title }),
      ...(status !== undefined && { status }),
      ...(sortDirection !== undefined && { sortDirection }),
      ...(maxScoreFrom !== undefined && { maxScoreFrom }),
    }

    if (type === 'OPEN') {
      return {
        type: 'OPEN',
        ...commonFilters,
        ...(withCoding !== undefined && { withCoding }),
      }
    }

    return {
      type: 'MCQ',
      ...commonFilters,
      ...(isMultiple !== undefined && { isMultiple }),
    }
  }, [type, title, status, sortDirection, maxScoreFrom, withCoding, isMultiple])

  useEffect(() => {
    let mounted = true

    const load = async (): Promise<void> => {
      try {
        setIsLoading(true)
        setLoadError(null)
        const data: TaskListItem[] =
          requestFilters.type === 'OPEN'
            ? (await getTasks(requestFilters)).map(toOpenTaskListItem)
            : (await getTestTasks(requestFilters)).map(toTestTaskListItem)

        if (mounted) {
          setTasks(data)
        }
      } catch (requestError) {
        if (mounted) {
          setTasks([])
          setLoadError(getErrorMessage(requestError, 'Не удалось загрузить список заданий.'))
        }
      } finally {
        if (mounted) {
          setIsLoading(false)
        }
      }
    }

    void load()

    return () => {
      mounted = false
    }
  }, [requestFilters])

  const prependTask = (task: Task) => {
    if (taskType === 'OPEN') {
      setTasks((currentTasks) => [toOpenTaskListItem(task), ...currentTasks])
    }
  }

  const replaceTask = (updatedTask: Task) => {
    setTasks((currentTasks) =>
      currentTasks.map((task) =>
        task.type === 'OPEN' && task.id === updatedTask.id ? toOpenTaskListItem(updatedTask) : task,
      ),
    )
  }

  const addTestTask = (task: DetailedTestTask) => {
    if (taskType === 'MCQ') {
      setTasks((currentTasks) => [toTestTaskListItem(task), ...currentTasks])
    }
  }

  const replaceTestTask = (updatedTask: DetailedTestTask) => {
    setTasks((currentTasks) =>
      currentTasks.map((task) =>
        task.type === 'MCQ' && task.id === updatedTask.id ? toTestTaskListItem(updatedTask) : task,
      ),
    )
  }

  const createDraftTask = async (values: OpenTaskFormValues): Promise<DetailedTask> => {
    try {
      setIsSaving(true)
      const { draft } = await saveOpenTaskWithFiles({
        ...getPublishOpenTaskValues(values),
        onProgress: setFileUploadProgress,
      })
      prependTask(draft)
      return draft
    } finally {
      setFileUploadProgress(null)
      setIsSaving(false)
    }
  }

  const publishNewTask = async (values: OpenTaskFormValues): Promise<DetailedTask> => {
    try {
      setIsPublishing(true)
      const result = await createAndPublishOpenTask({
        ...getPublishOpenTaskValues(values),
        onProgress: setFileUploadProgress,
      })
      prependTask(result.publishedTask)
      return result.publishedTask
    } finally {
      setFileUploadProgress(null)
      setIsPublishing(false)
    }
  }

  const updateDraftTask = async (
    taskId: TaskId,
    values: OpenTaskFormValues,
  ): Promise<DetailedTask> => {
    try {
      setIsSaving(true)
      const { task: updatedTask } = await editOpenTaskWithFiles(taskId, {
        task: getSaveOpenTaskRequest(values),
        files: getTaskFilesForUpload(values),
        onProgress: setFileUploadProgress,
      })
      replaceTask(updatedTask)
      return updatedTask
    } finally {
      setFileUploadProgress(null)
      setIsSaving(false)
    }
  }

  const publishDraftTask = async (
    taskId: TaskId,
    values: OpenTaskFormValues,
  ): Promise<DetailedTask> => {
    try {
      setIsPublishing(true)
      await editOpenTaskWithFiles(taskId, {
        task: getSaveOpenTaskRequest(values),
        files: getTaskFilesForUpload(values),
        onProgress: setFileUploadProgress,
      })

      const publishedTask = await publishOpenTask(taskId)
      replaceTask(publishedTask)
      return publishedTask
    } finally {
      setFileUploadProgress(null)
      setIsPublishing(false)
    }
  }

  return {
    tasks,
    isLoading,
    loadError,
    isSaving,
    isPublishing,
    fileUploadProgress,
    createDraftTask,
    publishNewTask,
    updateDraftTask,
    publishDraftTask,
    applyTaskUpdate: replaceTask,
    addTestTask,
    applyTestTaskUpdate: replaceTestTask,
  }
}
