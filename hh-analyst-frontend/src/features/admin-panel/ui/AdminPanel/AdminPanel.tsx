import { useCallback, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router'
import { Box, Flex, Text, useBreakpoint } from '@hh.ru/magritte-ui'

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

import { FIRST_PAGE, parsePageParam, usePagination } from '@/shared/lib/pagination'
import { Pagination } from '@/shared/ui/Pagination'

const PAGE_SIZE = 10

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
  const page = parsePageParam(searchParams.get('page')) ?? FIRST_PAGE
  const activeFilters = urlFilters

  const [query, setQuery] = useState(urlFilters.title ?? '')
  const [filtersByType, setFiltersByType] = useState<Record<Type, TaskFilters>>(() => ({
    OPEN: urlFilters.type === 'OPEN' ? urlFilters : { type: 'OPEN' },
    MCQ: urlFilters.type === 'MCQ' ? urlFilters : { type: 'MCQ' },
  }))

  const isMobile = useBreakpoint().isMobile

  const {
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

  const handlePageChange = useCallback(
    (nextPage: number): void => {
      setSearchParams((currentSearchParams) => {
        const nextSearchParams = new URLSearchParams(currentSearchParams)

        nextSearchParams.set('page', nextPage.toString())

        return nextSearchParams
      })
    },
    [setSearchParams],
  )

  const {
    currentPage,
    pageCount,
    hasPagination,
    items: paginatedTasks,
    goToPage,
    goToPreviousPage,
    goToNextPage,
  } = usePagination({
    items: tasks,
    page,
    pageSize: PAGE_SIZE,
    onPageChange: handlePageChange,
  })

  const handleApplyFilters = (filters: TaskFilters): void => {
    const nextFilters = withTaskFilterTitle(filters, activeFilters.title)
    const nextSearchParams = setTaskFiltersToSearchParams(searchParams, nextFilters)

    setFiltersByType((currentFilters) => ({
      ...currentFilters,
      [filters.type]: nextFilters,
    }))

    nextSearchParams.set('page', FIRST_PAGE.toString())
    setSearchParams(nextSearchParams)
  }

  const handleSearch = (): void => {
    const title = query.trim() || undefined
    const nextFilters = withTaskFilterTitle(activeFilters, title)
    const nextSearchParams = setTaskFiltersToSearchParams(searchParams, nextFilters)

    setFiltersByType((currentFilters) => ({
      ...currentFilters,
      [taskType]: nextFilters,
    }))

    nextSearchParams.set('page', FIRST_PAGE.toString())
    setSearchParams(nextSearchParams)
  }

  const handleTaskTypeChange = (nextTaskType: Type): void => {
    const nextFilters = filtersByType[nextTaskType]
    const nextSearchParams = setTaskFiltersToSearchParams(searchParams, nextFilters)

    setFiltersByType((currentFilters) => ({
      ...currentFilters,
      [taskType]: activeFilters,
    }))

    nextSearchParams.set('page', FIRST_PAGE.toString())
    setSearchParams(nextSearchParams)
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
      {loadError ? (
        <Text color="negative" role="alert">
          {loadError}
        </Text>
      ) : (
        <Box>
          {!isLoading && hasPagination && (
            <Pagination
              position="left"
              currentPage={currentPage}
              dataQa="pagination-admin-panel"
              onNextPage={goToNextPage}
              onPageChange={goToPage}
              onPreviousPage={goToPreviousPage}
              pageCount={pageCount}
            />
          )}

          <TasksList tasks={paginatedTasks} chooseTask={openTask} isLoading={isLoading} />

          {!isLoading && hasPagination && (
            <Pagination
              position="center"
              currentPage={currentPage}
              dataQa="pagination-admin-panel"
              onNextPage={goToNextPage}
              onPageChange={goToPage}
              onPreviousPage={goToPreviousPage}
              pageCount={pageCount}
            />
          )}
        </Box>
      )}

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
        onSaveDraft={async (values) => {
          await createDraftTask(values)
          closeCreateTask()
        }}
        onSubmit={async (values) => {
          await publishNewTask(values)
          closeCreateTask()
        }}
        onTestTaskCreated={addTestTask}
        isSaving={isSaving}
        isPublishing={isPublishing}
        fileUploadProgress={fileUploadProgress}
      />
    </Flex>
  )
}
