import type { Answer, OpenTaskAiReview } from '../types'

import type { SessionAdmin } from '@/entities/session/session-slice'
import type { ApiErrorResponse } from '@/shared/api'
import { toId } from '@/shared/types/ids'

export const aiReviewFixture: OpenTaskAiReview = {
  verdict: 'OK',
  confidence: 'HIGH',
  suggestedScore: 8,
  maxScore: 10,
  summary: 'Ответ решает основную задачу, но выводы можно обосновать подробнее.',
  criteria: [
    {
      name: 'Корректность решения',
      assessment: 'MET',
      evidence: 'Медиана рассчитана оконной функцией.',
      comment: 'Расчёт выполнен корректно.',
    },
    {
      name: 'Обоснование выводов',
      assessment: 'PARTIAL',
      evidence: 'Результат приведён без проверки выбросов.',
      comment: 'Стоит объяснить ограничения расчёта.',
    },
  ],
  flags: ['ANSWER_INCOMPLETE'],
  truncatedFiles: [],
}

export const aiReviewHistoryFixture: OpenTaskAiReview[] = [
  aiReviewFixture,
  {
    ...aiReviewFixture,
    suggestedScore: 7,
    summary: 'Предыдущая версия предварительной проверки.',
  },
]

export const createAiReviewErrorFixture = (status: number, message: string): ApiErrorResponse => ({
  status,
  error: '',
  message,
  path: '/api/admin/openTaskAiReviews/101',
  fieldErrors: null,
})

export const aiReviewNotFoundErrorFixture = createAiReviewErrorFixture(
  404,
  'Проверка для этого ответа ещё не проводилась',
)

export const aiReviewAlreadyRunningErrorFixture = createAiReviewErrorFixture(
  409,
  'Проверка этого ответа уже выполняется, результат появится через несколько секунд',
)

export const aiReviewNotPossibleErrorFixture = createAiReviewErrorFixture(
  422,
  'В ответе нет файлов',
)

export const aiReviewUnavailableErrorFixture = createAiReviewErrorFixture(
  503,
  'Сервис проверки перегружен, попробуйте через несколько минут',
)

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
