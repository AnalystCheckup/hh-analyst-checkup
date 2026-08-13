import { useEffect, useState } from 'react'

import { getDetailedTestTask } from '../api/tasks'
import type { DetailedTestTask, TestTask } from '../types'

import { getErrorMessage } from '@/shared/lib/errors'

type TestTaskDetailsState = {
  taskId: TestTask['id']
  detailedTask: DetailedTestTask | null
  isLoading: boolean
  error: string | null
}

export function useTestTaskDetails(task: TestTask) {
  const [state, setState] = useState<TestTaskDetailsState>(() => ({
    taskId: task.id,
    detailedTask: null,
    isLoading: true,
    error: null,
  }))

  useEffect(() => {
    let isActive = true

    const load = async () => {
      try {
        const data = await getDetailedTestTask(task.id)

        if (isActive) {
          setState({
            taskId: task.id,
            detailedTask: data,
            isLoading: false,
            error: null,
          })
        }
      } catch (requestError) {
        if (isActive) {
          setState({
            taskId: task.id,
            detailedTask: null,
            isLoading: false,
            error: getErrorMessage(
              requestError,
              'Не удалось загрузить тестовое задание. Попробуйте ещё раз.',
            ),
          })
        }
      }
    }

    void load()

    return () => {
      isActive = false
    }
  }, [task])

  if (state.taskId !== task.id) {
    return {
      detailedTask: null,
      isLoading: true,
      error: null,
    }
  }

  return {
    detailedTask: state.detailedTask,
    isLoading: state.isLoading,
    error: state.error,
  }
}
