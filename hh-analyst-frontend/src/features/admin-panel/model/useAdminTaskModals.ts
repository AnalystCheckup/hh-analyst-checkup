import { useState } from 'react'

import type { TaskListItem, Type } from '../types'

export function useAdminTaskModals() {
  const [isCreateOpen, setIsCreateOpen] = useState(false)
  const [createTaskType, setCreateTaskType] = useState<Type | null>(null)
  const [isFiltersOpen, setIsFiltersOpen] = useState(false)
  const [selectedTask, setSelectedTask] = useState<TaskListItem | null>(null)

  const openCreateTask = (taskType: Type) => {
    setCreateTaskType(taskType)
    setIsCreateOpen(true)
  }

  const closeCreateTask = () => {
    setIsCreateOpen(false)
    setCreateTaskType(null)
  }

  const openFilters = () => {
    setIsFiltersOpen(true)
  }

  const closeFilters = () => {
    setIsFiltersOpen(false)
  }

  const openTask = (task: TaskListItem) => {
    setSelectedTask(task)
  }

  const closeTask = () => {
    setSelectedTask(null)
  }

  return {
    isCreateOpen,
    createTaskType,
    isFiltersOpen,
    selectedTask,
    isTaskOpen: selectedTask !== null,
    openCreateTask,
    closeCreateTask,
    openFilters,
    closeFilters,
    openTask,
    closeTask,
  }
}
