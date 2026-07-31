import { useMemo, useState } from 'react'
import { useSearchParams } from 'react-router'
import { Flex, useBreakpoint } from '@hh.ru/magritte-ui'

import { getActiveTaskFiltersCount } from '../../lib/taskFilters'
import {
  getTaskFiltersFromSearchParams,
  setTaskFiltersToSearchParams,
} from '../../lib/taskFilterSearchParams'
import { useAdminTaskModals } from '../../model/useAdminTaskModals'
import { useAdminTasks } from '../../model/useAdminTasks'
import { type TaskFilters, type Type } from '../../types'
import { CreateTaskModal } from '../CreateTaskModal'
import { FilterModal } from '../FilterModal'
import { SearchPanel } from '../SearchPanel'
import { TaskForm } from '../TaskForm'
import { TasksList } from '../TasksList'
import { TaskTypeTabs } from '../TaskTypeTabs'
import { TestTaskDetailsModal } from '../TestTaskDetails'

const withTaskFilterTitle = <T extends TaskFilters>(filters: T, title: string | undefined): T => {
  const nextFilters = { ...filters }

  if (title === undefined) {
    delete nextFilters.title
  } else {
    nextFilters.title = title
  }

  return nextFilters
}

export function AdminPanel() {
  const [searchParams, setSearchParams] = useSearchParams()
  const urlFilters = useMemo(() => getTaskFiltersFromSearchParams(searchParams), [searchParams])
  const taskType = urlFilters.type
  const [query, setQuery] = useState(urlFilters.title ?? '')
  const [filtersByType, setFiltersByType] = useState<Record<Type, TaskFilters>>(() => ({
    OPEN: urlFilters.type === 'OPEN' ? urlFilters : { type: 'OPEN' },
    MCQ: urlFilters.type === 'MCQ' ? urlFilters : { type: 'MCQ' },
  }))
  const activeFilters = urlFilters

  const isMobile = useBreakpoint().isMobile

  const {
    tasks,
    isLoading,
    isSaving,
    isPublishing,
    fileUploadProgress,
    createDraftTask,
    publishNewTask,
    updateDraftTask,
    publishDraftTask,
    applyTaskUpdate,
    addTestTask,
    applyTestTaskUpdate,
  } = useAdminTasks(taskType, activeFilters)
  const {
    isCreateOpen,
    createTaskType,
    isFiltersOpen,
    isTaskOpen,
    selectedTask,
    openCreateTask,
    closeCreateTask,
    openFilters,
    closeFilters,
    openTask,
    closeTask,
  } = useAdminTaskModals()

  const handleApplyFilters = (filters: TaskFilters): void => {
    const nextFilters = withTaskFilterTitle(filters, activeFilters.title)

    setFiltersByType((currentFilters) => ({
      ...currentFilters,
      [filters.type]: nextFilters,
    }))
    setSearchParams(setTaskFiltersToSearchParams(searchParams, nextFilters))
  }

  const handleSearch = (): void => {
    const title = query.trim() || undefined

    const nextFilters = withTaskFilterTitle(activeFilters, title)

    setFiltersByType((currentFilters) => ({
      ...currentFilters,
      [taskType]: nextFilters,
    }))
    setSearchParams(setTaskFiltersToSearchParams(searchParams, nextFilters))
  }

  const handleTaskTypeChange = (nextTaskType: Type): void => {
    const nextFilters = filtersByType[nextTaskType]

    setFiltersByType((currentFilters) => ({
      ...currentFilters,
      [taskType]: activeFilters,
    }))
    setSearchParams(setTaskFiltersToSearchParams(searchParams, nextFilters))
    setQuery(nextFilters.title ?? '')
  }

  return (
    <Flex direction="column" grow={1} px={!isMobile ? 60 : 15} py={50} gap={40}>
      <Flex direction="column" gap={20}>
        <TaskTypeTabs value={taskType} onChange={handleTaskTypeChange} />
        <SearchPanel
          query={query}
          onQueryChange={setQuery}
          openCreateTaskModal={openCreateTask}
          onOpenFilters={openFilters}
          activeFiltersCount={getActiveTaskFiltersCount(activeFilters)}
          onSearch={handleSearch}
        />
      </Flex>
      <TasksList tasks={tasks} chooseTask={openTask} isLoading={isLoading} />

      {isFiltersOpen && (
        <FilterModal
          isOpen
          taskType={taskType}
          filters={activeFilters}
          onApply={handleApplyFilters}
          onClose={closeFilters}
        />
      )}

      {selectedTask?.type === 'OPEN' ? (
        <TaskForm
          task={selectedTask}
          isOpen={isTaskOpen}
          isSaving={isSaving}
          isPublishing={isPublishing}
          onSave={updateDraftTask}
          onPublish={publishDraftTask}
          fileUploadProgress={fileUploadProgress}
          onTaskUpdated={applyTaskUpdate}
          onClose={closeTask}
        />
      ) : null}

      {selectedTask?.type === 'MCQ' ? (
        <TestTaskDetailsModal
          isOpen={isTaskOpen}
          task={selectedTask}
          onTaskUpdated={applyTestTaskUpdate}
          onClose={closeTask}
        />
      ) : null}

      <CreateTaskModal
        isOpen={isCreateOpen}
        taskType={createTaskType}
        onClose={closeCreateTask}
        onSaveDraft={(values) => {
          void createDraftTask(values).then(closeCreateTask)
        }}
        onSubmit={(values) => {
          void publishNewTask(values).then(closeCreateTask)
        }}
        onTestTaskCreated={addTestTask}
        isSaving={isSaving}
        isPublishing={isPublishing}
        fileUploadProgress={fileUploadProgress}
      />
    </Flex>
  )
}
