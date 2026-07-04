import { Avatar, Box, Flex, Text, useBreakpoint } from '@hh.ru/magritte-ui'

import { getCandidateName, getInitials } from '../../lib/candidates'
import type { Candidate, SelectionResult } from '../../types'

import { CandidateSelectionResult } from './CandidateSelectionResult'

import './CandidateItem.scss'

type CandidateItemProps = {
  candidate: Candidate
  onSelectionResultChange: (userId: number, selectionResult: SelectionResult) => void
}

export function CandidateItem({ candidate, onSelectionResultChange }: CandidateItemProps) {
  const isMobile = useBreakpoint().isMobile

  const { userId, firstName, lastName, email, selectionResult, totalScore } = candidate
  const candidateName = getCandidateName(firstName, lastName)
  const initials = getInitials(firstName, lastName)

  return (
    <Flex
      direction={isMobile ? 'column' : 'row'}
      align={isMobile ? 'flex-start' : 'center'}
      justify={isMobile ? 'flex-start' : 'space-between'}
      gap={20}
      width="100%"
      className="candidate-item"
    >
      <Flex direction="row" align="center" gap={16}>
        <Avatar
          mode={initials === '' ? 'placeholder' : 'letters'}
          letters={initials}
          style="color-8"
          size={48}
          aria-label={`Аватар ${candidateName}`}
        />

        <Flex direction="column" gap={4}>
          <Box
            style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}
            grow={1}
          >
            <Text typography="label-1-regular">{candidateName}</Text>
          </Box>

          <Box style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
            <Text typography="label-2-regular" style="secondary" className="">
              {email}
            </Text>
          </Box>
        </Flex>
      </Flex>

      <Flex
        align={'flex-start'}
        width={170}
        justify={isMobile ? 'flex-start' : 'space-between'}
        gap={16}
        direction={'column'}
      >
        <CandidateSelectionResult
          userId={userId}
          selectionResult={selectionResult}
          onChange={(nextSelectionResult) => {
            onSelectionResultChange(userId, nextSelectionResult)
          }}
        />
        <Flex gap={10} align="center" direction={'row'}>
          <Text typography="label-2-regular" style="secondary">
            Балл
          </Text>
          <Text typography="label-1-regular">{totalScore}</Text>
        </Flex>
      </Flex>
    </Flex>
  )
}
