import {
  TEST_TASK_ANSWER_OPTIONS_MAX_COUNT,
  TEST_TASK_ANSWER_OPTIONS_MIN_COUNT,
} from './testTaskAnswerOptions'
import type {
  TestTaskAnswerOptionTextErrors,
  TestTaskFormValues,
  TestTaskValidationErrors,
  TestTaskValidationResult,
} from './testTaskTypes'

const REQUIRED_FIELD_MESSAGE = 'Обязательное поле'

export function validateTestTask(values: TestTaskFormValues): TestTaskValidationResult {
  const errors: TestTaskValidationErrors = {}
  const answerOptionTexts: TestTaskAnswerOptionTextErrors = {}

  if (values.title.trim().length === 0) {
    errors.title = REQUIRED_FIELD_MESSAGE
  }

  const score = Number(values.score)

  if (values.score.trim().length === 0 || !Number.isFinite(score) || score < 1) {
    errors.score = 'Укажите число больше 0'
  }

  values.answerOptions.forEach((option) => {
    if (option.text.trim().length === 0) {
      answerOptionTexts[option.key] = REQUIRED_FIELD_MESSAGE
    }
  })

  if (Object.keys(answerOptionTexts).length > 0) {
    errors.answerOptionTexts = answerOptionTexts
  }

  if (
    values.answerOptions.length < TEST_TASK_ANSWER_OPTIONS_MIN_COUNT ||
    values.answerOptions.length > TEST_TASK_ANSWER_OPTIONS_MAX_COUNT
  ) {
    errors.answerOptions =
      `Добавьте от ${TEST_TASK_ANSWER_OPTIONS_MIN_COUNT.toString()} ` +
      `до ${TEST_TASK_ANSWER_OPTIONS_MAX_COUNT.toString()} вариантов ответа`
  } else if (!values.answerOptions.some((option) => option.isCorrect)) {
    errors.answerOptions = 'Отметьте хотя бы один правильный ответ'
  } else if (
    !values.isMultiple &&
    values.answerOptions.filter((option) => option.isCorrect).length > 1
  ) {
    errors.answerOptions = 'Для одиночного выбора отметьте только один правильный ответ'
  } else {
    const normalizedTexts = values.answerOptions.map((option) => option.text.trim().toLowerCase())

    if (new Set(normalizedTexts).size !== normalizedTexts.length) {
      errors.answerOptions = 'Варианты ответа не должны повторяться'
    }
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
  }
}
