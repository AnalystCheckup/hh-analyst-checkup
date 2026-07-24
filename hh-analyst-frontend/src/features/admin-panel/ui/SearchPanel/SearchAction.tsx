import { type RefObject, useRef, useState } from 'react'
import { ActionList, Button, Flex, Tag } from '@hh.ru/magritte-ui'
import { AdjustmentsOutlinedSize16, PlusOutlinedSize16 } from '@hh.ru/magritte-ui/icon'

import { createTaskOptions } from '../../model/constants'
import type { Type } from '../../types'

type SearchActionsProps = {
  onOpenFilters: () => void
  openCreateTaskModal: (taskType: Type) => void
  activeFiltersCount: number
}

export function SearchActions({
  onOpenFilters,
  openCreateTaskModal,
  activeFiltersCount,
}: SearchActionsProps) {
  const createActionRef = useRef<HTMLButtonElement>(null)
  const actionListActivatorRef = createActionRef as RefObject<HTMLElement>
  const [isCreateDropVisible, setCreateDropVisible] = useState(false)

  const handleSelectTaskType = (taskType: Type) => {
    setCreateDropVisible(false)
    openCreateTaskModal(taskType)
  }

  return (
    <Flex direction="row" gap={12} wrap="nowrap" className="search-panel__actions">
      <div className="search-panel__create-action">
        <Button
          ref={createActionRef}
          mode="primary"
          style="neutral"
          postfix={<PlusOutlinedSize16 initialColor="contrast" />}
          onClick={() => {
            setCreateDropVisible((isVisible) => !isVisible)
          }}
        >
          Создать задачу
        </Button>

        <ActionList
          visible={isCreateDropVisible}
          onClose={() => {
            setCreateDropVisible(false)
          }}
          dropProps={{
            activatorRef: actionListActivatorRef,
            placement: 'bottom-left',
            width: 240,
            minHeight: 0,
            padding: 12,
            role: 'menu',
          }}
        >
          <Flex direction="column" gap={4}>
            {createTaskOptions.map((option) => (
              <Button
                key={option.value}
                mode="tertiary"
                style="neutral"
                stretched
                spaceBetween
                onClick={() => {
                  handleSelectTaskType(option.value)
                }}
              >
                {option.text}
              </Button>
            ))}
          </Flex>
        </ActionList>
      </div>

      <div className="search-panel__filter-action">
        <Button
          mode="secondary"
          style="neutral"
          aria-label="Фильтры"
          postfix={<AdjustmentsOutlinedSize16 initialColor="primary" />}
          onClick={onOpenFilters}
        >
          Фильтры
        </Button>

        {activeFiltersCount > 0 && (
          <span className="search-panel__filter-count" aria-hidden="true">
            <Tag size="medium" style="accent">
              {activeFiltersCount.toString()}
            </Tag>
          </span>
        )}
      </div>
    </Flex>
  )
}
