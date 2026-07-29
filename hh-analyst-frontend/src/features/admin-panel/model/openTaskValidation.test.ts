import type { OpenTaskFormValues } from './openTaskTypes'
import { validateOpenTaskForPublish, validateOpenTaskForSave } from './openTaskValidation'

const validValues: OpenTaskFormValues = {
  taskType: 'OPEN',
  title: 'SQL analysis',
  conditionText: 'Download the dataset and prepare conclusions',
  withCoding: true,
  maxScore: '100',
  markingScheme: 'Correct answer - 100 points',
  files: [],
}

describe('openTaskValidation', () => {
  it.each(['', '   ', '0', '-1', 'не число'])(
    'не разрешает сохранить задачу с некорректным максимальным баллом "%s"',
    (maxScore) => {
      const result = validateOpenTaskForSave({
        ...validValues,
        maxScore,
      })

      expect(result.isValid).toBe(false)
      expect(result.errors.maxScore).toBe('Укажите число больше 0')
    },
  )

  it('не разрешает сохранить задачу с максимальным баллом больше 100', () => {
    const result = validateOpenTaskForSave({
      ...validValues,
      maxScore: '101',
    })

    expect(result.isValid).toBe(false)
    expect(result.errors.maxScore).toBe('Максимальный балл не может быть больше 100')
  })

  it('не разрешает опубликовать задачу с максимальным баллом больше 100', () => {
    const result = validateOpenTaskForPublish({
      ...validValues,
      maxScore: '101',
    })

    expect(result.isValid).toBe(false)
    expect(result.errors.maxScore).toBe('Максимальный балл не может быть больше 100')
  })
})
