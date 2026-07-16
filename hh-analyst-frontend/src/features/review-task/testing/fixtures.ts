import type { Answer } from '../types'

import type { AnswerId, AssignmentId, FileId, OpenTaskId, ReviewId } from '@/shared/types/ids'

export const codingAnswer: Answer = {
  answerId: 101 as AnswerId,
  assignmentId: 201 as AssignmentId,
  openTaskId: 301 as OpenTaskId,
  taskTitle: 'SQL с кодом',
  conditionText: 'Найдите медианную зарплату.',
  withCoding: true,
  maxScore: 10,
  markingScheme: '- 5 баллов за корректный SQL',
  answerStatus: 'SUBMITTED',
  submittedAt: '2026-07-09T12:00:00Z',
  review: null,
  files: [
    {
      id: 401 as FileId,
      originalName: 'explanation.pdf',
      uploadedAt: '2026-07-09T12:00:00Z',
      url: '/files/explanation.pdf',
    },
    {
      id: 402 as FileId,
      originalName: 'solution.sql',
      uploadedAt: '2026-07-09T12:00:00Z',
      url: '/files/solution.sql',
    },
  ],
}

export const textAnswer: Answer = {
  ...codingAnswer,
  answerId: 102 as AnswerId,
  taskTitle: 'Аналитика без кода',
  withCoding: false,
  maxScore: 5,
  markingScheme: '- 5 баллов за выводы',
  files: [
    {
      id: 403 as FileId,
      originalName: 'analysis.pdf',
      uploadedAt: '2026-07-09T13:00:00Z',
      url: '/files/analysis.pdf',
    },
  ],
  review: {
    reviewId: 501 as ReviewId,
    answerId: 102 as AnswerId,
    score: 4,
    comment: 'Хорошая структура ответа',
    reviewedAt: '2026-07-09T14:00:00Z',
  },
}
