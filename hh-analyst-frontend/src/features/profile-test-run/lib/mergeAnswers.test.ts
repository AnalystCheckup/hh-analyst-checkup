import { describe, expect, it } from 'vitest'

import { mergeAnswers } from './mergeAnswers'

describe('mergeAnswers', () => {
  it('если локальных ответов нет, возвращает ответы сервера без изменений', () => {
    const result = mergeAnswers({ 1: [10] }, {})

    expect(result.answers).toEqual({ 1: [10] })
    expect(result.unsynced).toEqual([])
  })

  it('если локальный ответ совпадает с серверным (в любом порядке), не считает его несинхронизированным', () => {
    const result = mergeAnswers({ 1: [10, 20] }, { 1: [20, 10] })

    expect(result.answers).toEqual({ 1: [10, 20] })
    expect(result.unsynced).toEqual([])
  })

  it('локальный ответ, отличающийся от серверного, побеждает и попадает в unsynced', () => {
    const result = mergeAnswers({ 1: [10] }, { 1: [20] })

    expect(result.answers).toEqual({ 1: [20] })
    expect(result.unsynced).toEqual([{ taskId: 1, selectedOptionIds: [20] }])
  })

  it('локальный ответ на вопрос, которого не было на сервере, добавляется и попадает в unsynced', () => {
    const result = mergeAnswers({}, { 2: [30] })

    expect(result.answers).toEqual({ 2: [30] })
    expect(result.unsynced).toEqual([{ taskId: 2, selectedOptionIds: [30] }])
  })

  it('корректно обрабатывает несколько вопросов одновременно', () => {
    const result = mergeAnswers({ 1: [10], 2: [20] }, { 1: [10], 2: [99], 3: [1] })

    expect(result.answers).toEqual({ 1: [10], 2: [99], 3: [1] })
    expect(result.unsynced).toEqual([
      { taskId: 2, selectedOptionIds: [99] },
      { taskId: 3, selectedOptionIds: [1] },
    ])
  })
})
