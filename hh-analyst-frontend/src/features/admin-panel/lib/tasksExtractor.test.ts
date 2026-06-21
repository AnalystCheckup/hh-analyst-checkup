import { TASK_STATUSES, TASK_TYPES } from '../model/constants'

import { extractTextStatus, extractTextType } from './tasksExtractor'

describe('tasksExtractor', () => {
  it.each(TASK_TYPES)('возвращает текст для типа $value', ({ value, text }) => {
    expect(extractTextType(value)).toBe(text)
  })

  it.each(TASK_STATUSES)('возвращает текст для статуса $value', ({ value, text }) => {
    expect(extractTextStatus(value)).toBe(text)
  })
})
