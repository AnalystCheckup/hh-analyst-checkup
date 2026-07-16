import type { AssignmentOpenTaskResponse } from '../types'

import { apiRequest } from '@/shared/api'

export async function getAssignedTasks(): Promise<AssignmentOpenTaskResponse[]> {
  return apiRequest<AssignmentOpenTaskResponse[]>({ method: 'GET', url: '/tasks/assigned' })
}
