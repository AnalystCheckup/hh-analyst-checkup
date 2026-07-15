import { useParams } from 'react-router'

import { ReviewTask } from '@/features/review-task'
import type { CandidateId } from '@/shared/types/ids'

export function ReviewPage() {
  const { userId } = useParams()
  const parsedCandidateId = Number(userId)
  const candidateId =
    Number.isSafeInteger(parsedCandidateId) && parsedCandidateId > 0
      ? (parsedCandidateId as CandidateId)
      : null

  return <ReviewTask candidateId={candidateId} />
}
