import { Button, DotPages, Flex } from '@hh.ru/magritte-ui'
import { ChevronLeftOutlinedSize16, ChevronRightOutlinedSize16 } from '@hh.ru/magritte-ui/icon'

type PaginationProps = {
  currentPage: number
  onPreviousPage: () => void
  pageCount: number
  onNextPage: () => void
  dataQa?: string
  visibleCount?: number
}

export function Pagination({
  currentPage,
  onPreviousPage,
  pageCount,
  onNextPage,
  dataQa = 'pagination',
  visibleCount = 6,
}: PaginationProps) {
  return (
    <Flex gap={12} align="center" justify="center" width="100%">
      <Button
        mode="secondary"
        size="small"
        disabled={currentPage === 1}
        hideLabel
        icon={<ChevronLeftOutlinedSize16 />}
        aria-label="Предыдущая страница"
        onClick={onPreviousPage}
      >
        Предыдущая страница
      </Button>
      <DotPages
        active={currentPage}
        count={pageCount}
        data-qa={dataQa}
        visibleCount={visibleCount}
      />
      <Button
        mode="secondary"
        size="small"
        disabled={currentPage === pageCount}
        hideLabel
        icon={<ChevronRightOutlinedSize16 />}
        aria-label="Следующая страница"
        onClick={onNextPage}
      >
        Следующая страница
      </Button>
    </Flex>
  )
}
