import type { DetailedTask, Task } from '../types'

export const taskFixture: Task = {
  id: 1,
  title: 'SQL-анализ',
  shortDescription: 'Описание задачи',
  type: 'OPEN',
  maxScore: 100,
  status: 'DRAFT',
  createdAt: '2026-06-08T15:20:00Z',
  publishedAt: '2026-06-09T15:20:00Z',
  archivedAt: '2026-06-10T15:20:00Z',
}

export const tasksFixture: Task[] = [
  taskFixture,
  {
    id: 2,
    title: 'JavaScript',
    shortDescription: 'Описание задачи по JS',
    type: 'MCQ',
    maxScore: 50,
    status: 'PUBLISHED',
    createdAt: '2026-06-11T15:20:00Z',
    publishedAt: '2026-06-12T15:20:00Z',
    archivedAt: '2026-06-13T15:20:00Z',
  },
]

export const detailedTaskFixture: DetailedTask = {
  ...taskFixture,
  conditionText: 'Решите задачу с использованием SQL',
  markingScheme: '100 баллов за полностью корректное решение',
  updatedAt: '2026-06-15T15:20:00Z',
}

export const draftDetailedTask: DetailedTask = {
  ...detailedTaskFixture,
  status: 'DRAFT',
  id: 1,
}

export const publishedTask: DetailedTask = {
  ...detailedTaskFixture,
  status: 'PUBLISHED',
  publishedAt: '2026-06-15T15:35:00Z',
  id: 1,
}

export const uploadedTaskFileFixture = {
  id: 1,
  name: 'test.csv',
  size: 1024,
  mimeType: 'text/csv',
  uploadedAt: '2026-06-15T15:30:00Z',
}
