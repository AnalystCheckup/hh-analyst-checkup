import { type RefObject, useRef, useState } from 'react'
import { ActionList, Button, Flex } from '@hh.ru/magritte-ui'
import { AdjustmentsOutlinedSize16, PlusOutlinedSize16 } from '@hh.ru/magritte-ui/icon'

import { createTaskOptions } from '../../model/constants'
import type { Type } from '../../types'

type SearchActionsProps = {
  onOpenFilters: () => void
  openCreateTaskModal: (taskType: Type) => void
}

export function SearchActions({ onOpenFilters, openCreateTaskModal }: SearchActionsProps) {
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

      <Button
        mode="secondary"
        style="neutral"
        postfix={<AdjustmentsOutlinedSize16 initialColor="primary" />}
        onClick={onOpenFilters}
      >
        Фильтры
      </Button>
    </Flex>
  )
}
