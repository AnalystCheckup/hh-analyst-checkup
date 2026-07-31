import { detailedTaskFixture } from '../testing/fixtures'

import {
  getCreateOpenTaskRequest,
  getOpenTaskFormValuesFromDetailedTask,
  OPEN_TASK_FORM_INITIAL_VALUES,
} from './openTaskForm'

describe('openTaskForm', () => {
  it('оставляет максимальный балл пустым в новой задаче', () => {
    expect(OPEN_TASK_FORM_INITIAL_VALUES.maxScore).toBe('')
  })

  it('преобразует максимальный балл в число для API', () => {
    expect(
      getCreateOpenTaskRequest({
        ...OPEN_TASK_FORM_INITIAL_VALUES,
        title: 'Задача',
        conditionText: 'Условие',
        maxScore: '25',
        markingScheme: 'Схема оценки',
      }).maxScore,
    ).toBe(25)
  })

  it('преобразует максимальный балл существующей задачи в строку для формы', () => {
    expect(getOpenTaskFormValuesFromDetailedTask(detailedTaskFixture).maxScore).toBe(
      detailedTaskFixture.maxScore.toString(),
    )
  })
})
