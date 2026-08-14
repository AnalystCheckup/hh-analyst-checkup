import { useCallback } from 'react'
import { Button, Flex, Loader, Text, useBreakpoint } from '@hh.ru/magritte-ui'
import { UserSinglePlusFilledSize24 } from '@hh.ru/magritte-ui/icon'

import { useAdminUsersModals } from '../../model/useAdminUsersModals'
import { useCandidates } from '../../model/useCandidates'
import { useCandidatesSearchParams } from '../../model/useCandidatesFilters'
import { CandidatesFilters } from '../CandidateFilters/CandidateFilters'
import { CandidatesTable } from '../CandidatesTable/CandidatesTable'
import { CreateAdminModal } from '../CreateAdminModal/CreateAdminModal'
import { CreateCandidateModal } from '../CreateCandidateModal/CreateCandidateModal'
import { ExportCandidatesButton } from '../ExportCandidatesButton/ExportCandidatesButton'

import { FIRST_PAGE, usePagination } from '@/shared/lib/pagination'
import { Pagination } from '@/shared/ui/Pagination'

const PAGE_SIZE = 10

export function AdminUsersPanel() {
  const isMobile = useBreakpoint().isMobile

  const { closeModal, isCreateAdminOpen, isCreateCandidateOpen, openCreateCandidate } =
    useAdminUsersModals()

  const {
    candidates,
    isLoading,
    error,
    handleAdminsCreated,
    handleCandidateDisable,
    handleCandidatesCreated,
    handleSelectionResultChange,
  } = useCandidates()

  const { status, sortBy, sortDirection, page, updateParams } = useCandidatesSearchParams()

  const handlePageChange = useCallback(
    (nextPage: number): void => {
      updateParams({ page: nextPage })
    },
    [updateParams],
  )

  const {
    currentPage,
    pageCount,
    hasPagination,
    items: paginatedCandidates,
    goToPage,
    goToPreviousPage,
    goToNextPage,
  } = usePagination({
    items: candidates,
    page,
    pageSize: PAGE_SIZE,
    onPageChange: handlePageChange,
  })

  return (
    <>
      <Flex direction="column" grow={1} px={!isMobile ? 60 : 15} py={50} gap={40}>
        <Flex
          justify="space-between"
          direction={isMobile ? 'column' : 'row'}
          gap={40}
          align={isMobile ? 'flex-start' : 'center'}
        >
          <CandidatesFilters
            status={status}
            sortBy={sortBy}
            sortDirection={sortDirection}
            onStatusChange={(status) => {
              updateParams({
                status,
                page: FIRST_PAGE,
              })
            }}
            onSortChange={(sortBy, sortDirection) => {
              updateParams({
                sortBy,
                sortDirection: sortBy ? sortDirection : undefined,
                page: FIRST_PAGE,
              })
            }}
          />

          <Flex className="button-add-candidate" gap={12} direction={{ xs: 'column', l: 'row' }}>
            <ExportCandidatesButton candidates={candidates} />

            <Button
              onClick={openCreateCandidate}
              mode="primary"
              icon={<UserSinglePlusFilledSize24 mode="primary" />}
              style="accent"
            >
              Отправить приглашения
            </Button>
          </Flex>
        </Flex>

        <Flex
          direction="column"
          grow={1}
          justify={candidates.length > 0 ? 'flex-start' : 'center'}
          align="center"
        >
          {isLoading ? (
            <Loader size={24} aria-label="Загрузка списка кандидатов" />
          ) : error ? (
            <Text style="negative" role="alert">
              {error}
            </Text>
          ) : candidates.length > 0 ? (
            <>
              {hasPagination && (
                <Pagination
                  position="flex-start"
                  currentPage={currentPage}
                  onNextPage={goToNextPage}
                  onPageChange={goToPage}
                  onPreviousPage={goToPreviousPage}
                  pageCount={pageCount}
                  dataQa="pagination-admin-users"
                />
              )}
              <CandidatesTable
                candidates={paginatedCandidates}
                onCandidateDisable={handleCandidateDisable}
                onSelectionResultChange={handleSelectionResultChange}
              />

              {hasPagination && (
                <Pagination
                  position="center"
                  currentPage={currentPage}
                  onNextPage={goToNextPage}
                  onPageChange={goToPage}
                  onPreviousPage={goToPreviousPage}
                  pageCount={pageCount}
                  dataQa="pagination-admin-users"
                />
              )}
            </>
          ) : (
            <Text>Кандидаты не найдены</Text>
          )}
        </Flex>
      </Flex>

      <CreateAdminModal
        isOpen={isCreateAdminOpen}
        onClose={closeModal}
        onCreated={handleAdminsCreated}
      />

      <CreateCandidateModal
        isOpen={isCreateCandidateOpen}
        onClose={closeModal}
        onCreated={handleCandidatesCreated}
      />
    </>
  )
}
