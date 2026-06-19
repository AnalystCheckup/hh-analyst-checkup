import { useState } from 'react'
import { Button, Flex, SearchInput, useBreakpoint } from '@hh.ru/magritte-ui'

import { SearchActions } from './SearchAction'

import './SearchPanel.scss'

export type SearchPanelProps = {
  query: string
  onQueryChange: (value: string) => void
  onOpenFilters: () => void
}

export function SearchPanel({ query, onQueryChange, onOpenFilters }: SearchPanelProps) {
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

        {!isMobile && showActions && <SearchActions onOpenFilters={onOpenFilters} />}

        <Button mode="primary" style="accent">
          Найти
        </Button>
      </Flex>

      {isMobile && showActions && <SearchActions onOpenFilters={onOpenFilters} />}
    </Flex>
  )
}
