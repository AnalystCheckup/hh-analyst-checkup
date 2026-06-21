import type { Status } from '../types'
import type { DetailedTask, Task } from '../types'

import { apiRequest } from '@/shared/api'

export async function getTasks(taskValue?: Status): Promise<Task[]> {
  const searchParams = new URLSearchParams()

  if (taskValue) {
    searchParams.append('task', taskValue)
  }

  const data: Promise<Task[]> = apiRequest<Task[]>({
    method: 'GET',
    url: `/admin/tasks${taskValue ? '?' : ''}${searchParams.toString()}`,
  })
  return data
}

export async function getDetailedTask(id: number): Promise<DetailedTask> {
  const data: Promise<DetailedTask> = apiRequest<DetailedTask>({
    method: 'GET',
    url: `/admin/tasks/${id.toString()}`,
  })
  return data
}
