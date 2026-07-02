import { useState } from 'react'
import { Button, Flex, SearchInput, useBreakpoint } from '@hh.ru/magritte-ui'

import type { Type } from '../../types'

import { SearchActions } from './SearchAction'

import './SearchPanel.scss'

export type SearchPanelProps = {
  query: string
  onQueryChange: (value: string) => void
  openCreateTaskModal: (taskType: Type) => void
  onOpenFilters: () => void
}

export function SearchPanel({
  query,
  onQueryChange,
  openCreateTaskModal,
  onOpenFilters,
}: SearchPanelProps) {
  const [isFocused, setIsFocused] = useState<boolean>(false)
  const isMobile = useBreakpoint().isMobile

  const showActions = isMobile || !isFocused

  return (
    <Flex direction="column" gap={12}>
      <Flex direction="row" gap={12} className="search-panel__top">
        <SearchInput
          className="search-panel__input"
          placeholder="Название задачи"
          value={query}
          onChange={onQueryChange}
          onFocus={() => {
            setIsFocused(true)
          }}
          onBlur={() => {
            setIsFocused(false)
          }}
        />

        {!isMobile && showActions && (
          <SearchActions onOpenFilters={onOpenFilters} openCreateTaskModal={openCreateTaskModal} />
        )}

        <Button mode="primary" style="accent">
          Найти
        </Button>
      </Flex>

      {isMobile && showActions && (
        <SearchActions onOpenFilters={onOpenFilters} openCreateTaskModal={openCreateTaskModal} />
      )}
    </Flex>
  )
}
