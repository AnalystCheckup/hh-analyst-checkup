import { useState } from 'react'
import { Flex, useBreakpoint } from '@hh.ru/magritte-ui'

import { useAdminTaskModals } from '../../model/useAdminTaskModals'
import { useAdminTasks } from '../../model/useAdminTasks'
import { type TaskFilters } from '../../types'
import { CreateTaskModal } from '../CreateTaskModal'
import { FilterModal } from '../FilterModal'
import { SearchPanel } from '../SearchPanel'
import { TaskForm } from '../TaskForm'
import { TasksList } from '../TasksList'

export function AdminPanel() {
  const [query, setQuery] = useState('')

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
  } = useAdminTasks()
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

  const handleApplyFilters = (_filters: TaskFilters): void => {
    // TODO: фильтрация будет на бэкенде
  }

  return (
    <Flex direction="column" grow={1} px={!isMobile ? 60 : 15} py={50} gap={40}>
      <SearchPanel
        query={query}
        onQueryChange={setQuery}
        openCreateTaskModal={openCreateTask}
        onOpenFilters={openFilters}
      />
      <TasksList tasks={tasks} chooseTask={openTask} isLoading={isLoading} />

      <FilterModal isOpen={isFiltersOpen} onApply={handleApplyFilters} onClose={closeFilters} />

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
        isSaving={isSaving}
        isPublishing={isPublishing}
        fileUploadProgress={fileUploadProgress}
      />
    </Flex>
  )
}
