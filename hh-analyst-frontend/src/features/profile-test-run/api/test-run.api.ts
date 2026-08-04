import type { AssignedTestDetailDto } from '../types'

import { apiRequest } from '@/shared/api'
import type { TestId } from '@/shared/types/ids'

export async function startAssignedTest(testId: TestId): Promise<AssignedTestDetailDto> {
  return apiRequest<AssignedTestDetailDto>({
    method: 'GET',
    url: `/tasks/assigned/test/${testId.toString()}`,
  })
}
