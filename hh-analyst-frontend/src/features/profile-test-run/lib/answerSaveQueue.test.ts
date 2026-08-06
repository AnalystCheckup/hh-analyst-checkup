import { describe, expect, it, vi } from 'vitest'

import { createAnswerSaveQueue } from './answerSaveQueue'

describe('createAnswerSaveQueue', () => {
  it('сохраняет ответ и не считает его проваленным при успехе', async () => {
    const saveAnswer = vi.fn().mockResolvedValue(undefined)
    const queue = createAnswerSaveQueue(saveAnswer)

    queue.enqueue(1, [10])
    await queue.waitForAll()

    expect(saveAnswer).toHaveBeenCalledWith(1, [10])
    expect(queue.getFailedTaskAssignmentIds()).toEqual([])
  })

  it('запоминает id вопроса, если сохранение завершилось ошибкой', async () => {
    const saveAnswer = vi.fn().mockRejectedValue(new Error('network error'))
    const queue = createAnswerSaveQueue(saveAnswer)

    queue.enqueue(1, [10])
    await queue.waitForAll()

    expect(queue.getFailedTaskAssignmentIds()).toEqual([1])
  })

  it('успешный повторный вызов для того же вопроса убирает его из списка проваленных', async () => {
    const saveAnswer = vi.fn().mockResolvedValue(undefined)
    const queue = createAnswerSaveQueue(saveAnswer)

    queue.enqueue(1, [10])
    queue.enqueue(1, [20])
    await queue.waitForAll()

    expect(queue.getFailedTaskAssignmentIds()).toEqual([])
    expect(saveAnswer).toHaveBeenLastCalledWith(1, [20])
  })

  it('сохраняет ответы разных вопросов независимо друг от друга', async () => {
    const saveAnswer = vi.fn().mockResolvedValue(undefined)
    const queue = createAnswerSaveQueue(saveAnswer)

    queue.enqueue(1, [10])
    queue.enqueue(2, [20])
    await queue.waitForAll()

    expect(saveAnswer).toHaveBeenCalledWith(1, [10])
    expect(saveAnswer).toHaveBeenCalledWith(2, [20])
    expect(saveAnswer).toHaveBeenCalledTimes(2)
  })

  it('выполняет повторные сохранения одного вопроса по очереди, а не параллельно', async () => {
    const order: string[] = []
    const saveAnswer = vi.fn(async (_taskAssignmentId: number, selectedOptionIds: number[]) => {
      order.push(`start-${selectedOptionIds.join(',')}`)
      await new Promise((resolve) => setTimeout(resolve, 10))
      order.push(`end-${selectedOptionIds.join(',')}`)
    })
    const queue = createAnswerSaveQueue(saveAnswer)

    queue.enqueue(1, [10])
    queue.enqueue(1, [20])
    await queue.waitForAll()

    expect(order).toEqual(['start-10', 'end-10', 'start-20', 'end-20'])
  })

  it('retryFailed повторяет только вопросы с проваленным сохранением', async () => {
    const saveAnswer = vi.fn().mockRejectedValueOnce(new Error('fail')).mockResolvedValue(undefined)
    const queue = createAnswerSaveQueue(saveAnswer)

    queue.enqueue(1, [10])
    await queue.waitForAll()
    expect(queue.getFailedTaskAssignmentIds()).toEqual([1])

    await queue.retryFailed()

    expect(queue.getFailedTaskAssignmentIds()).toEqual([])
    expect(saveAnswer).toHaveBeenCalledTimes(2)
  })

  it('retryFailed ничего не делает, если проваленных сохранений нет', async () => {
    const saveAnswer = vi.fn().mockResolvedValue(undefined)
    const queue = createAnswerSaveQueue(saveAnswer)

    await queue.retryFailed()

    expect(saveAnswer).not.toHaveBeenCalled()
  })
})
