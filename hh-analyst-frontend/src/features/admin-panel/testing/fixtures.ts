import type {
  CreateOpenTaskRequest,
  DetailedTask,
  DetailedTestTask,
  FileResponse,
  Task,
  TestTask,
  TestTaskRequest,
} from '../types'

import { toId } from '@/shared/types/ids'

export const taskIdFixture = toId(1, 'Task')
export const secondTaskIdFixture = toId(2, 'Task')
export const testTaskIdFixture = toId(101, 'Task')
export const taskFileIdFixture = toId(1, 'File')

export const taskFixture: Task = {
  id: taskIdFixture,
  title: 'SQL-анализ',
  withCoding: true,
  maxScore: 100,
  status: 'DRAFT',
  createdAt: '2026-06-08T15:20:00Z',
  publishedAt: null,
  archivedAt: null,
}

export const tasksFixture: Task[] = [
  taskFixture,
  {
    id: secondTaskIdFixture,
    title: 'JavaScript',
    withCoding: false,
    maxScore: 50,
    status: 'PUBLISHED',
    createdAt: '2026-06-11T15:20:00Z',
    publishedAt: '2026-06-12T15:20:00Z',
    archivedAt: '2026-06-13T15:20:00Z',
  },
]

export const testTaskFixture: TestTask = {
  id: testTaskIdFixture,
  title: 'Основы SQL',
  isMultiple: true,
  score: 10,
  status: 'PUBLISHED',
  createdAt: '2026-06-08T15:20:00Z',
  updatedAt: '2026-06-08T15:25:00Z',
  publishedAt: '2026-06-08T15:30:00Z',
  archivedAt: null,
}

export const testTaskRequestFixture: TestTaskRequest = {
  title: 'Основы SQL',
  isMultiple: true,
  score: 10,
  answerOptions: [
    { text: 'INNER JOIN', isCorrect: true },
    { text: 'GROUP BY', isCorrect: false },
  ],
}

export const detailedTestTaskFixture: DetailedTestTask = {
  ...testTaskFixture,
  status: 'DRAFT',
  publishedAt: null,
  answerOptions: [
    { id: 1, text: 'INNER JOIN', isCorrect: true },
    { id: 2, text: 'GROUP BY', isCorrect: false },
  ],
}

export const updatedTestTaskRequestFixture: TestTaskRequest = {
  title: 'Продвинутый SQL',
  isMultiple: false,
  score: 15,
  answerOptions: [
    { id: 1, text: 'Оконные функции', isCorrect: true },
    { text: 'Декартово произведение', isCorrect: false },
  ],
}

export const updatedDetailedTestTaskFixture: DetailedTestTask = {
  ...detailedTestTaskFixture,
  title: updatedTestTaskRequestFixture.title,
  isMultiple: updatedTestTaskRequestFixture.isMultiple,
  score: updatedTestTaskRequestFixture.score,
  updatedAt: '2026-06-08T16:00:00Z',
  answerOptions: [
    { id: 1, text: 'Оконные функции', isCorrect: true },
    { id: 3, text: 'Декартово произведение', isCorrect: false },
  ],
}

export const publishedDetailedTestTaskFixture: DetailedTestTask = {
  ...detailedTestTaskFixture,
  status: 'PUBLISHED',
  publishedAt: '2026-06-08T16:30:00Z',
}

export const archivedDetailedTestTaskFixture: DetailedTestTask = {
  ...publishedDetailedTestTaskFixture,
  status: 'ARCHIVED',
  archivedAt: '2026-06-08T17:00:00Z',
}

export const detailedTaskFixture: DetailedTask = {
  ...taskFixture,
  conditionText: 'Решите задачу с использованием SQL',
  markingScheme: '100 баллов за полностью корректное решение',
  updatedAt: '2026-06-15T15:20:00Z',
}

export const createOpenTaskRequestFixture: CreateOpenTaskRequest = {
  title: 'Dataset analysis task',
  conditionText: 'Download the dataset, analyze the data, and upload the result file',
  withCoding: true,
  maxScore: 100,
  markingScheme: 'Correct analysis - 60 points; formatting - 20 points; conclusions - 20 points',
}

export const uploadedTaskFileFixture: FileResponse = {
  id: taskFileIdFixture,
  originalName: 'dataset.csv',
  contentType: 'text/csv',
  sizeBytes: 128,
  uploadedAt: '2026-06-15T15:30:00Z',
  url: 'http://localhost/files/dataset.csv',
}

export const publishedDetailedTaskFixture: DetailedTask = {
  ...detailedTaskFixture,
  status: 'PUBLISHED',
  publishedAt: '2026-06-28T10:39:44.198393Z',
  markingScheme: '# Проверка',
}

export const publishedTaskFixture: Task = {
  ...taskFixture,
  status: 'PUBLISHED',
  publishedAt: '2026-06-28T10:39:44.198393Z',
}

export const archivedDetailedTaskFixture: DetailedTask = {
  ...publishedDetailedTaskFixture,
  status: 'ARCHIVED',
  archivedAt: '2026-06-28T10:43:36.169112Z',
}

export const publishedTask: DetailedTask = {
  ...detailedTaskFixture,
  status: 'PUBLISHED',
  title: 'SQL-анализ',
  conditionText: 'Скачайте файл и решите задачу.',
  markingScheme: '# Проверка\n\n- Корректный SQL',
  createdAt: '2026-06-28T10:39:44.088446Z',
  publishedAt: '2026-06-28T10:39:44.198393Z',
  archivedAt: '2026-06-28T10:43:36.169112Z',
}

export const draftDetailedTask: DetailedTask = {
  ...detailedTaskFixture,
  status: 'DRAFT',
  publishedAt: null,
  archivedAt: null,
}
