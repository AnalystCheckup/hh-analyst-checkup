import { useParams } from 'react-router'

import { ReviewTask } from '@/features/review-task'
import { parsePositiveId } from '@/shared/types/ids'

export function ReviewPage() {
  const { userId } = useParams()
  const candidateId = parsePositiveId(userId, 'Candidate')

  return <ReviewTask candidateId={candidateId} />
}
