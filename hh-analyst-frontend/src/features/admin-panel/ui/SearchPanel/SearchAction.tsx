// SearchActions.tsx

import { Button, Flex } from '@hh.ru/magritte-ui'
import { AdjustmentsOutlinedSize16, PlusOutlinedSize16 } from '@hh.ru/magritte-ui/icon'

type SearchActionsProps = {
  onOpenFilters: () => void
}

export function SearchActions({ onOpenFilters }: SearchActionsProps) {
  return (
    <Flex direction="row" gap={12} wrap="nowrap" className="search-panel__actions">
      <Button
        mode="primary"
        style="neutral"
        postfix={<PlusOutlinedSize16 initialColor="contrast" />}
      >
        Создать задачу
      </Button>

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
