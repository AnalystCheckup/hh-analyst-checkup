import { Flex } from '@hh.ru/magritte-ui'

import type { Candidate, SelectionResult } from '../../types'

import { CandidateItem } from './CandidateItem'

type CandidatesTableProps = {
  candidates: Candidate[]
  onSelectionResultChange: (userId: number, selectionResult: SelectionResult) => void
}

export function CandidatesTable({ candidates, onSelectionResultChange }: CandidatesTableProps) {
  return (
    <Flex direction="column" gap={12} width={'100%'}>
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
