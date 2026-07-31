import { Button, Flex, Text, useBreakpoint } from '@hh.ru/magritte-ui'
import { UserSinglePlusFilledSize24 } from '@hh.ru/magritte-ui/icon'

import { useAdminUsersModals } from '../../model/useAdminUsersModals'
import { useCandidates } from '../../model/useCandidates'
import { useCandidatesSearchParams } from '../../model/useCandidatesFilters'
import { CandidatesFilters } from '../CandidateFilters/CandidateFilters'
import { CandidatesTable } from '../CandidatesTable/CandidatesTable'
import { CreateAdminModal } from '../CreateAdminModal/CreateAdminModal'
import { CreateCandidateModal } from '../CreateCandidateModal/CreateCandidateModal'
import { ExportCandidatesButton } from '../ExportCandidatesButton/ExportCandidatesButton'

export function AdminUsersPanel() {
  const isMobile = useBreakpoint().isMobile
  const { closeModal, isCreateAdminOpen, isCreateCandidateOpen, openCreateCandidate } =
    useAdminUsersModals()

  const { candidates, handleAdminsCreated, handleCandidatesCreated, handleSelectionResultChange } =
    useCandidates()

  const { status, sortBy, sortDirection, updateParams } = useCandidatesSearchParams()

  return (
    <>
      <Flex direction="column" grow={1} px={!isMobile ? 60 : 15} py={50} gap={40}>
        <Flex
          justify={'space-between'}
          direction={isMobile ? 'column' : 'row'}
          gap={40}
          align={isMobile ? 'flex-start' : 'center'}
        >
          <CandidatesFilters
            status={status}
            sortBy={sortBy}
            sortDirection={sortDirection}
            onStatusChange={(status) => {
              updateParams({ status })
            }}
            onSortChange={(sortBy, sortDirection) => {
              updateParams({
                sortBy,
                sortDirection: sortBy ? sortDirection : undefined,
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
          {candidates.length > 0 ? (
            <CandidatesTable
              candidates={candidates}
              onSelectionResultChange={handleSelectionResultChange}
            />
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
