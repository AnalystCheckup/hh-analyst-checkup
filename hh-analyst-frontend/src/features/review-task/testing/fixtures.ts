import type { Answer } from '../types'

import type { SessionAdmin } from '@/entities/session/session-slice'
import { toId } from '@/shared/types/ids'

export const reviewerFixture: SessionAdmin = {
  firstName: 'Мария',
  lastName: 'Иванова',
  middleName: null,
  role: 'ADMIN',
  status: 'COMPLETED',
  birthDate: null,
  age: null,
  universityId: null,
  universityName: null,
  tokenExpiresAt: '2026-07-10T14:00:00Z',
}

export const codingAnswer: Answer = {
  answerId: toId(101, 'Answer'),
  assignmentId: toId(201, 'Assignment'),
  openTaskId: toId(301, 'Task'),
  taskTitle: 'SQL с кодом',
  conditionText: 'Найдите медианную зарплату.',
  withCoding: true,
  maxScore: 10,
  markingScheme: '- 5 баллов за корректный SQL',
  answerStatus: 'SUBMITTED',
  submittedAt: '2026-07-09T12:00:00Z',
  review: null,
  taskFiles: [
    {
      id: toId(400, 'File'),
      originalName: 'dataset.csv',
      uploadedAt: '2026-07-09T11:00:00Z',
      url: '/files/dataset.csv',
    },
  ],
  files: [
    {
      id: toId(401, 'File'),
      originalName: 'explanation.pdf',
      uploadedAt: '2026-07-09T12:00:00Z',
      url: '/files/explanation.pdf',
    },
    {
      id: toId(402, 'File'),
      originalName: 'solution.sql',
      uploadedAt: '2026-07-09T12:00:00Z',
      url: '/files/solution.sql',
    },
  ],
}

export const textAnswer: Answer = {
  ...codingAnswer,
  answerId: toId(102, 'Answer'),
  taskTitle: 'Аналитика без кода',
  withCoding: false,
  maxScore: 5,
  markingScheme: '- 5 баллов за выводы',
  files: [
    {
      id: toId(403, 'File'),
      originalName: 'analysis.pdf',
      uploadedAt: '2026-07-09T13:00:00Z',
      url: '/files/analysis.pdf',
    },
  ],
  review: {
    reviewId: toId(501, 'Review'),
    answerId: toId(102, 'Answer'),
    score: 4,
    comment: 'Хорошая структура ответа',
    reviewedAt: '2026-07-09T14:00:00Z',
    reviewer: reviewerFixture,
  },
}
