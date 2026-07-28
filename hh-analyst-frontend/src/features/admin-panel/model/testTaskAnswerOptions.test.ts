import {
  addTestTaskAnswerOption,
  createTestTaskAnswerOption,
  normalizeTestTaskAnswerOptionsForMode,
  removeTestTaskAnswerOption,
  setTestTaskAnswerOptionCorrect,
  TEST_TASK_ANSWER_OPTIONS_MAX_COUNT,
  TEST_TASK_ANSWER_OPTIONS_MIN_COUNT,
  updateTestTaskAnswerOptionText,
} from './testTaskAnswerOptions'
import { createInitialTestTaskFormValues, getTestTaskRequest } from './testTaskForm'
import { validateTestTask } from './testTaskValidation'

describe('testTaskAnswerOptions', () => {
  it('создаёт форму с минимальным количеством вариантов', () => {
    const values = createInitialTestTaskFormValues()

    expect(values.taskType).toBe('MCQ')
    expect(values.answerOptions).toHaveLength(TEST_TASK_ANSWER_OPTIONS_MIN_COUNT)
    expect(new Set(values.answerOptions.map((option) => option.key))).toHaveProperty(
      'size',
      TEST_TASK_ANSWER_OPTIONS_MIN_COUNT,
    )
  })

  it('создаёт вариант с переданными данными и внутренним ключом', () => {
    const option = createTestTaskAnswerOption({
      id: 42,
      text: 'Ответ',
      isCorrect: true,
    })

    expect(option.id).toBe(42)
    expect(option.text).toBe('Ответ')
    expect(option.isCorrect).toBe(true)
    expect(typeof option.key).toBe('string')
    expect(option.key.length).toBeGreaterThan(0)
  })

  it('добавляет варианты только до максимального количества', () => {
    let options = createInitialTestTaskFormValues().answerOptions

    for (let index = options.length; index < TEST_TASK_ANSWER_OPTIONS_MAX_COUNT + 2; index += 1) {
      options = addTestTaskAnswerOption(options)
    }

    expect(options).toHaveLength(TEST_TASK_ANSWER_OPTIONS_MAX_COUNT)
  })

  it('не изменяет исходный массив при добавлении варианта', () => {
    const options = createInitialTestTaskFormValues().answerOptions
    const updatedOptions = addTestTaskAnswerOption(options)

    expect(updatedOptions).not.toBe(options)
    expect(options).toHaveLength(TEST_TASK_ANSWER_OPTIONS_MIN_COUNT)
    expect(updatedOptions).toHaveLength(TEST_TASK_ANSWER_OPTIONS_MIN_COUNT + 1)
  })

  it('возвращает тот же массив при попытке превысить максимум', () => {
    let options = createInitialTestTaskFormValues().answerOptions

    while (options.length < TEST_TASK_ANSWER_OPTIONS_MAX_COUNT) {
      options = addTestTaskAnswerOption(options)
    }

    expect(addTestTaskAnswerOption(options)).toBe(options)
  })

  it('не удаляет варианты ниже минимального количества', () => {
    const options = createInitialTestTaskFormValues().answerOptions

    expect(removeTestTaskAnswerOption(options, options[0]?.key ?? '')).toBe(options)
  })

  it('удаляет только выбранный вариант и сохраняет порядок остальных', () => {
    const first = createTestTaskAnswerOption({ text: 'Первый' })
    const second = createTestTaskAnswerOption({ text: 'Второй' })
    const third = createTestTaskAnswerOption({ text: 'Третий' })

    const updatedOptions = removeTestTaskAnswerOption([first, second, third], second.key)

    expect(updatedOptions).toEqual([first, third])
  })

  it('обновляет текст выбранного варианта', () => {
    const options = createInitialTestTaskFormValues().answerOptions
    const optionKey = options[0]?.key ?? ''

    const updatedOptions = updateTestTaskAnswerOptionText(options, optionKey, 'Новый ответ')

    expect(updatedOptions[0]?.text).toBe('Новый ответ')
    expect(updatedOptions[1]?.text).toBe('')
  })

  it('не меняет варианты при обновлении неизвестного ключа', () => {
    const options = createInitialTestTaskFormValues().answerOptions

    const updatedOptions = updateTestTaskAnswerOptionText(options, 'unknown-key', 'Новый ответ')

    expect(updatedOptions).toEqual(options)
  })

  it('в одиночном режиме оставляет только один правильный вариант', () => {
    const first = createTestTaskAnswerOption({ isCorrect: true })
    const second = createTestTaskAnswerOption()

    const options = setTestTaskAnswerOptionCorrect([first, second], second.key, true, false)

    expect(options.map((option) => option.isCorrect)).toEqual([false, true])
  })

  it('в множественном режиме сохраняет несколько правильных вариантов', () => {
    const first = createTestTaskAnswerOption({ isCorrect: true })
    const second = createTestTaskAnswerOption()

    const options = setTestTaskAnswerOptionCorrect([first, second], second.key, true, true)

    expect(options.map((option) => option.isCorrect)).toEqual([true, true])
  })

  it('снимает отметку только с выбранного варианта', () => {
    const first = createTestTaskAnswerOption({ isCorrect: true })
    const second = createTestTaskAnswerOption({ isCorrect: true })

    const options = setTestTaskAnswerOptionCorrect([first, second], second.key, false, false)

    expect(options.map((option) => option.isCorrect)).toEqual([true, false])
  })

  it('при переключении в одиночный режим сохраняет первый правильный вариант', () => {
    const options = [
      createTestTaskAnswerOption({ isCorrect: true }),
      createTestTaskAnswerOption({ isCorrect: true }),
      createTestTaskAnswerOption({ isCorrect: true }),
    ]

    expect(
      normalizeTestTaskAnswerOptionsForMode(options, false).map((option) => option.isCorrect),
    ).toEqual([true, false, false])
  })

  it('не нормализует ответы в множественном режиме', () => {
    const options = [
      createTestTaskAnswerOption({ isCorrect: true }),
      createTestTaskAnswerOption({ isCorrect: true }),
    ]

    expect(normalizeTestTaskAnswerOptionsForMode(options, true)).toBe(options)
  })

  it('валидирует ответы и преобразует заполненную форму в API-request', () => {
    const values = createInitialTestTaskFormValues()
    values.title = ' SQL '
    values.score = '10'
    values.answerOptions = [
      createTestTaskAnswerOption({
        id: 1,
        text: ' INNER JOIN ',
        isCorrect: true,
      }),
      createTestTaskAnswerOption({
        text: ' GROUP BY ',
        isCorrect: false,
      }),
    ]

    expect(validateTestTask(values)).toEqual({ isValid: true, errors: {} })
    expect(getTestTaskRequest(values)).toEqual({
      title: 'SQL',
      isMultiple: false,
      score: 10,
      answerOptions: [
        { id: 1, text: 'INNER JOIN', isCorrect: true },
        { text: 'GROUP BY', isCorrect: false },
      ],
    })
  })
})
