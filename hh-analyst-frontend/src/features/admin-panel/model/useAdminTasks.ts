import { useEffect, useState } from 'react'

import {
  createAndPublishOpenTask,
  editOpenTaskWithFiles,
  getTasks,
  getTestTasks,
  publishOpenTask,
  saveOpenTaskWithFiles,
} from '../api/tasks'
import type { DetailedTask, Task, TaskFilters, TaskListItem, Type } from '../types'

import {
  getPublishOpenTaskValues,
  getSaveOpenTaskRequest,
  getTaskFilesForUpload,
} from './openTaskForm'
import type { OpenTaskFormValues } from './openTaskTypes'

import type { OpenTaskId } from '@/shared/types/ids'

export type UseAdminTasksResult = {
  tasks: TaskListItem[]
  isLoading: boolean
  isSaving: boolean
  isPublishing: boolean
  fileUploadProgress: number | null
  createDraftTask: (values: OpenTaskFormValues) => Promise<DetailedTask>
  publishNewTask: (values: OpenTaskFormValues) => Promise<DetailedTask>
  updateDraftTask: (taskId: OpenTaskId, values: OpenTaskFormValues) => Promise<DetailedTask>
  publishDraftTask: (taskId: OpenTaskId, values: OpenTaskFormValues) => Promise<DetailedTask>
  applyTaskUpdate: (task: Task) => void
}

const toOpenTaskListItem = (task: Task): TaskListItem => ({ ...task, type: 'OPEN' })

export function useAdminTasks(taskType: Type, filters: TaskFilters): UseAdminTasksResult {
  const [tasks, setTasks] = useState<TaskListItem[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [isSaving, setIsSaving] = useState(false)
  const [isPublishing, setIsPublishing] = useState(false)
  const [fileUploadProgress, setFileUploadProgress] = useState<number | null>(null)

  useEffect(() => {
    let mounted = true

    const load = async () => {
      try {
        setIsLoading(true)
        const data: TaskListItem[] =
          taskType === 'OPEN'
            ? (await getTasks(filters.type === 'OPEN' ? filters : { type: 'OPEN' })).map(
                toOpenTaskListItem,
              )
            : (await getTestTasks(filters.type === 'MCQ' ? filters : { type: 'MCQ' })).map(
                (task) => ({ ...task, type: 'MCQ' }),
              )

        if (mounted) {
          setTasks(data)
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
  }, [filters, taskType])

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
    taskId: OpenTaskId,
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
    taskId: OpenTaskId,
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
    isSaving,
    isPublishing,
    fileUploadProgress,
    createDraftTask,
    publishNewTask,
    updateDraftTask,
    publishDraftTask,
    applyTaskUpdate: replaceTask,
  }
}
