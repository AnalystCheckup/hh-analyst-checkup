import {
  createTestTaskAnswerOption,
  TEST_TASK_ANSWER_OPTIONS_MAX_COUNT,
} from './testTaskAnswerOptions'
import { createInitialTestTaskFormValues } from './testTaskForm'
import type { TestTaskAnswerOptionFormValue, TestTaskFormValues } from './testTaskTypes'
import { validateTestTask } from './testTaskValidation'

const createValidValues = (): TestTaskFormValues => ({
  ...createInitialTestTaskFormValues(),
  title: 'Основы SQL',
  score: '5',
  answerOptions: [
    createTestTaskAnswerOption({ text: 'INNER JOIN', isCorrect: true }),
    createTestTaskAnswerOption({ text: 'GROUP BY', isCorrect: false }),
  ],
})

const getOption = (values: TestTaskFormValues, index: number): TestTaskAnswerOptionFormValue => {
  const option = values.answerOptions[index]

  if (!option) {
    throw new Error(`Answer option ${index.toString()} is missing`)
  }

  return option
}

describe('validateTestTask', () => {
  it('принимает корректное задание с одним правильным ответом', () => {
    expect(validateTestTask(createValidValues())).toEqual({
      isValid: true,
      errors: {},
    })
  })

  it('принимает несколько правильных ответов в множественном режиме', () => {
    const values = createValidValues()
    values.isMultiple = true
    values.answerOptions[1] = {
      ...getOption(values, 1),
      isCorrect: true,
    }

    expect(validateTestTask(values)).toEqual({
      isValid: true,
      errors: {},
    })
  })

  it('требует непустое название после trim', () => {
    const values = createValidValues()
    values.title = '   '

    expect(validateTestTask(values).errors.title).toBe('Обязательное поле')
  })

  it.each(['', '0', '-1', 'NaN', 'Infinity'])(
    'отклоняет некорректное количество баллов: %s',
    (score) => {
      const values = createValidValues()
      values.score = score

      expect(validateTestTask(values).errors.score).toBe('Укажите число больше 0')
    },
  )

  it('показывает ошибки для каждого пустого варианта', () => {
    const values = createValidValues()
    const firstKey = getOption(values, 0).key
    const secondKey = getOption(values, 1).key
    values.answerOptions[0] = { ...getOption(values, 0), text: '' }
    values.answerOptions[1] = { ...getOption(values, 1), text: '   ' }

    expect(validateTestTask(values).errors.answerOptionTexts).toEqual({
      [firstKey]: 'Обязательное поле',
      [secondKey]: 'Обязательное поле',
    })
  })

  it('отклоняет количество вариантов меньше минимального', () => {
    const values = createValidValues()
    values.answerOptions = [getOption(values, 0)]

    expect(validateTestTask(values).errors.answerOptions).toBe(
      'Добавьте от 2 до 6 вариантов ответа',
    )
  })

  it('отклоняет количество вариантов больше максимального', () => {
    const values = createValidValues()
    values.answerOptions = Array.from(
      { length: TEST_TASK_ANSWER_OPTIONS_MAX_COUNT + 1 },
      (_, index) =>
        createTestTaskAnswerOption({
          text: `Ответ ${index.toString()}`,
          isCorrect: index === 0,
        }),
    )

    expect(validateTestTask(values).errors.answerOptions).toBe(
      'Добавьте от 2 до 6 вариантов ответа',
    )
  })

  it('требует хотя бы один правильный ответ', () => {
    const values = createValidValues()
    values.answerOptions = values.answerOptions.map((option) => ({
      ...option,
      isCorrect: false,
    }))

    expect(validateTestTask(values).errors.answerOptions).toBe(
      'Отметьте хотя бы один правильный ответ',
    )
  })

  it('не принимает несколько правильных ответов в одиночном режиме', () => {
    const values = createValidValues()
    values.answerOptions[1] = {
      ...getOption(values, 1),
      isCorrect: true,
    }

    expect(validateTestTask(values).errors.answerOptions).toBe(
      'Для одиночного выбора отметьте только один правильный ответ',
    )
  })

  it('находит дубли без учёта регистра и пробелов', () => {
    const values = createValidValues()
    values.answerOptions[0] = {
      ...getOption(values, 0),
      text: '  Inner Join ',
    }
    values.answerOptions[1] = {
      ...getOption(values, 1),
      text: 'INNER JOIN',
    }

    expect(validateTestTask(values).errors.answerOptions).toBe(
      'Варианты ответа не должны повторяться',
    )
  })

  it('возвращает одновременно независимые ошибки полей', () => {
    const values = createValidValues()
    const firstKey = getOption(values, 0).key
    values.title = ''
    values.score = ''
    values.answerOptions[0] = {
      ...getOption(values, 0),
      text: '',
      isCorrect: false,
    }
    values.answerOptions[1] = {
      ...getOption(values, 1),
      isCorrect: false,
    }

    expect(validateTestTask(values)).toEqual({
      isValid: false,
      errors: {
        title: 'Обязательное поле',
        score: 'Укажите число больше 0',
        answerOptionTexts: {
          [firstKey]: 'Обязательное поле',
        },
        answerOptions: 'Отметьте хотя бы один правильный ответ',
      },
    })
  })
})
