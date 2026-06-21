import { useEffect, useState } from 'react'
import { Flex, useBreakpoint } from '@hh.ru/magritte-ui'

import { getTasks } from '../../api/tasks'
import { type Task, type TaskFilters } from '../../types'
import { FilterModal } from '../FilterModal'
import { SearchPanel } from '../SearchPanel'
import { TasksList } from '../TasksList'

export function AdminPanel() {
  const [query, setQuery] = useState('')
  const [isOpenFilterModal, setIsOpenFilterModal] = useState(false)

  const isMobile = useBreakpoint().isMobile

  const [tasks, setTasks] = useState<Task[]>([])

  const handleApplyFilters = (_filters: TaskFilters): void => {
    // TODO: фильтрация будет на бэкенде
  }

  useEffect(() => {
    void getTasks().then(setTasks)
  }, [])

  return (
    <Flex direction="column" grow={1} px={!isMobile ? 60 : 15} py={50} gap={40}>
      <SearchPanel
        query={query}
        onQueryChange={setQuery}
        onOpenFilters={() => {
          setIsOpenFilterModal(true)
        }}
      />
      <TasksList tasks={tasks} />

      <FilterModal
        isOpen={isOpenFilterModal}
        onApply={handleApplyFilters}
        onClose={() => {
          setIsOpenFilterModal(false)
        }}
      />
    </Flex>
  )
}
