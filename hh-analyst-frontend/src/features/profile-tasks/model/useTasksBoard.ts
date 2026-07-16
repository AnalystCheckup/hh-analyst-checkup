import { useEffect, useState } from 'react'

import { getAssignedTasks } from '../api/tasks.api'
import { mapAssignedTaskToCandidateTask } from '../lib/mapAssignedTask'
import type { CandidateTask } from '../types'

export function useTasksBoard() {
  const [tasks, setTasks] = useState<CandidateTask[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    void getAssignedTasks()
      .then((dtos) => {
        setTasks(dtos.map(mapAssignedTaskToCandidateTask))
      })
      .catch(() => {
        setError('Не удалось загрузить задания. Попробуйте обновить страницу.')
      })
      .finally(() => {
        setIsLoading(false)
      })
  }, [])

  const totalCount = tasks.length
  const completedCount = tasks.filter((task) => task.status !== 'NOT_STARTED').length

  const handleSubmitAll = () => {
    // отправка заданий
  }

  return {
    tasks,
    isLoading,
    error,
    totalCount,
    completedCount,
    handleSubmitAll,
  }
}
