import { server } from '@tests/msw/server'
import { describe, expect, it } from 'vitest'

import {
  aiReviewFixture,
  aiReviewHistoryFixture,
  aiReviewNotPossibleErrorFixture,
} from '../testing/fixtures'
import {
  createGetOpenTaskAiReviewHandler,
  createGetOpenTaskAiReviewHistoryHandler,
  createStartOpenTaskAiReviewHandler,
} from '../testing/handlers'

import { getHistoryOpenTaskAIReview, getOpenTaskAIReview, startOpenTaskAIReview } from './ai'

import { toId } from '@/shared/types/ids'

const answerId = toId(101, 'Answer')

describe('AI review API', () => {
  it('получает последнюю проверку ответа', async () => {
    server.use(createGetOpenTaskAiReviewHandler())

    await expect(getOpenTaskAIReview(answerId)).resolves.toEqual(aiReviewFixture)
  })

  it('запускает новую проверку ответа', async () => {
    server.use(createStartOpenTaskAiReviewHandler())

    await expect(startOpenTaskAIReview(answerId)).resolves.toEqual(aiReviewFixture)
  })

  it('получает историю проверок', async () => {
    server.use(createGetOpenTaskAiReviewHistoryHandler())

    await expect(getHistoryOpenTaskAIReview(answerId)).resolves.toEqual(aiReviewHistoryFixture)
  })

  it('сохраняет статус и тело ошибки эндпоинта', async () => {
    server.use(
      createStartOpenTaskAiReviewHandler({
        body: aiReviewNotPossibleErrorFixture,
        status: 422,
      }),
    )

    await expect(startOpenTaskAIReview(answerId)).rejects.toMatchObject({
      response: {
        status: 422,
        data: aiReviewNotPossibleErrorFixture,
      },
    })
  })
})
