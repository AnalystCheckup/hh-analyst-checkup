import { type MouseEvent, useState } from 'react'
import { useNavigate } from 'react-router'
import { Avatar, Box, Card, Flex, Text, useBreakpoint } from '@hh.ru/magritte-ui'

import { getCandidateName, getInitials } from '../../lib/candidates'
import type { Candidate, SelectionResult } from '../../types'

import { CandidateSelectionResult } from './CandidateSelectionResult'

import './CandidateItem.scss'

import { useAppSelector } from '@/app/store'
import { selectIsSuperAdmin } from '@/entities/session/selectors'
import { getErrorMessage } from '@/shared/lib/errors'
import type { CandidateId } from '@/shared/types/ids'
import { DisableButton } from '@/shared/ui/DisableButton'
import { DisableUserDialog } from '@/shared/ui/DisableUserDialog'

type CandidateItemProps = {
  candidate: Candidate
  onCandidateDisable: (userId: CandidateId) => Promise<void>
  onSelectionResultChange: (userId: CandidateId, selectionResult: SelectionResult) => void
}

export function CandidateItem({
  candidate,
  onCandidateDisable,
  onSelectionResultChange,
}: CandidateItemProps) {
  const isMobile = useBreakpoint().isMobile
  const navigate = useNavigate()
  const [isDisableDialogOpen, setIsDisableDialogOpen] = useState(false)
  const [isDisabling, setIsDisabling] = useState(false)
  const [disableError, setDisableError] = useState<string | null>(null)

  const {
    userId,
    firstName,
    lastName,
    middleName,
    email,
    age,
    university,
    selectionResult,
    totalScore,
  } = candidate

  const isSuperAdmin = useAppSelector(selectIsSuperAdmin)

  const candidateName = getCandidateName(firstName, lastName, middleName)
  const initials = getInitials(firstName, lastName)
  const trimmedUniversity = university?.trim()
  const candidateUniversity =
    trimmedUniversity !== undefined && trimmedUniversity.length > 0 ? trimmedUniversity : undefined
  const openAnswers = () => {
    void navigate(`/admin-panel/users/reviews/${userId.toString()}`)
  }
  const closeDisableDialog = () => {
    setIsDisableDialogOpen(false)
    setDisableError(null)
  }
  const handleDisableConfirm = async () => {
    setIsDisabling(true)
    setDisableError(null)

    try {
      await onCandidateDisable(userId)
      closeDisableDialog()
    } catch (requestError) {
      setDisableError(
        getErrorMessage(requestError, 'Не удалось отключить пользователя. Попробуйте ещё раз.'),
      )
    } finally {
      setIsDisabling(false)
    }
  }

  return (
    <Flex className="candidate-item" width="100%">
      <Card
        Element="div"
        padding={16}
        borderRadius={12}
        borderWidth="default"
        borderStyle="phantom"
        style="primary"
        hoverStyle="secondary"
        pressEnabled
        stretched
        onClick={openAnswers}
      >
        <Flex
          direction={isMobile ? 'column' : 'row'}
          align={isMobile ? 'flex-start' : 'center'}
          justify={isMobile ? 'flex-start' : 'space-between'}
          gap={20}
          width="100%"
          className="candidate-item__content"
        >
          <Flex direction="row" align="center" gap={16} className="candidate-item__person">
            <Avatar
              mode={initials === '' ? 'placeholder' : 'letters'}
              letters={initials}
              style="color-8"
              size={48}
              aria-label={`Аватар ${candidateName}`}
            />

            <Flex direction="column" gap={4} className="candidate-item__identity">
              <Box
                style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}
                grow={1}
              >
                <Text typography="label-1-regular">{candidateName}</Text>
              </Box>

              <Box className="candidate-item__email">
                <Text typography="label-2-regular" style="secondary">
                  {email}
                </Text>
              </Box>

              <Flex gap={12} wrap="wrap" className="candidate-item__details">
                <Text typography="label-2-regular" style="secondary">
                  Возраст: {age ?? 'не указан'}
                </Text>
                <Text typography="label-2-regular" style="secondary">
                  ВУЗ: {candidateUniversity ?? 'не указан'}
                </Text>
              </Flex>
            </Flex>
          </Flex>

          <Flex
            align="flex-start"
            width={170}
            justify={isMobile ? 'flex-start' : 'space-between'}
            gap={16}
            direction="column"
            className="candidate-item__controls"
          >
            <Box
              onClick={(event: MouseEvent<HTMLElement>) => {
                event.stopPropagation()
              }}
            >
              <CandidateSelectionResult
                userId={userId}
                selectionResult={selectionResult}
                onChange={(nextSelectionResult) => {
                  onSelectionResultChange(userId, nextSelectionResult)
                }}
              />
            </Box>
            <Flex gap={10} align="center" direction="row">
              <Text typography="label-2-regular" style="secondary">
                Балл
              </Text>
              <Text typography="label-1-regular">{totalScore}</Text>
            </Flex>
          </Flex>
        </Flex>
      </Card>
      {isSuperAdmin && (
        <Box
          className="candidate-item__disable"
          onClick={(event: MouseEvent<HTMLElement>) => {
            event.stopPropagation()
          }}
        >
          <DisableButton
            canDisable
            loading={isDisabling}
            onClick={() => {
              setIsDisableDialogOpen(true)
            }}
          />
        </Box>
      )}
      <DisableUserDialog
        isOpen={isDisableDialogOpen}
        isSubmitting={isDisabling}
        error={disableError}
        userName={candidateName}
        userEmail={email}
        onClose={closeDisableDialog}
        onConfirm={() => void handleDisableConfirm()}
      />
    </Flex>
  )
}
