import { Flex } from '@hh.ru/magritte-ui'

import type { Candidate, SelectionResult } from '../../types'

import { CandidateItem } from './CandidateItem'

import type { CandidateId } from '@/shared/types/ids'

type CandidatesTableProps = {
  candidates: Candidate[]
  onSelectionResultChange: (userId: CandidateId, selectionResult: SelectionResult) => void
}

export function CandidatesTable({ candidates, onSelectionResultChange }: CandidatesTableProps) {
  return (
    <Flex direction="column" gap={12} width={'100%'} mb={15}>
      {candidates.map((candidate) => (
        <CandidateItem
          candidate={candidate}
          key={candidate.email}
          onSelectionResultChange={onSelectionResultChange}
        />
      ))}
    </Flex>
  )
}
