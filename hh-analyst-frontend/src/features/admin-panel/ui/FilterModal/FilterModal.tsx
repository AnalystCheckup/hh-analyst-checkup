import { BottomSheet, Flex, Modal, Text, useBreakpoint } from '@hh.ru/magritte-ui'
import { CrossOutlinedSize24 } from '@hh.ru/magritte-ui/icon'

import { useFilterModal } from '../../model/useFilterModal'
import type { TaskFilters } from '../../types'

import { FilterContent } from './FilterContent'

import { FilterFooter } from '@/features/admin-panel/ui/FilterModal/FilterFooter'

type FilterModalProps = {
  isOpen: boolean
  onClose: () => void
  onApply: (filters: TaskFilters) => void
}

export function FilterModal({ isOpen, onClose }: FilterModalProps) {
  const { isMobile } = useBreakpoint()

  const filterState = useFilterModal({ onClose })

  const content = (
    <FilterContent
      score={filterState.score}
      setScore={filterState.setScore}
      setSelectedTypes={filterState.setSelectedTypes}
      setSelectedStatuses={filterState.setSelectedStatuses}
    />
  )

  const footer = <FilterFooter handleResetAndClose={filterState.handleResetAndClose} />

  if (isMobile) {
    return (
      <BottomSheet
        visible={isOpen}
        onClose={() => {
          onClose()
        }}
        footer={footer}
        header={
          <Flex justify={'space-between'} direction="row" px={12} pt={12}>
            <Text typography="title-2-semibold">Фильтры</Text>
            <CrossOutlinedSize24
              key="close"
              aria-label="close-filters"
              initialColor="secondary"
              onClick={onClose}
              data-qa="close-filters"
            />
          </Flex>
        }
      >
        <Flex direction="column" gap={25} pt={25} pb={120}>
          {content}
        </Flex>
      </BottomSheet>
    )
  }

  return (
    <Modal
      visible={isOpen}
      titleAlignment="left"
      title="Фильтры"
      position="right"
      onClose={onClose}
      actions={[
        <CrossOutlinedSize24
          key="close"
          aria-label="close-filters"
          initialColor="secondary"
          onClick={onClose}
          data-qa="close-filters"
        />,
      ]}
      footer={footer}
    >
      {content}
    </Modal>
  )
}
