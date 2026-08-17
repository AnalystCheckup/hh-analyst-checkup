import type { TestTaskAnswerOptionFormValue } from './testTaskTypes'

export const TEST_TASK_ANSWER_OPTIONS_MIN_COUNT = 2
export const TEST_TASK_ANSWER_OPTIONS_MAX_COUNT = 6

let answerOptionKeyCounter = 0

export function createAnswerOptionKey(): string {
  answerOptionKeyCounter += 1
  return `answer-option-${answerOptionKeyCounter.toString()}`
}

export function createTestTaskAnswerOption(
  values: Partial<Pick<TestTaskAnswerOptionFormValue, 'id' | 'text' | 'isCorrect'>> = {},
): TestTaskAnswerOptionFormValue {
  return {
    key: createAnswerOptionKey(),
    text: '',
    isCorrect: false,
    ...values,
  }
}

export function addTestTaskAnswerOption(
  options: TestTaskAnswerOptionFormValue[],
): TestTaskAnswerOptionFormValue[] {
  if (options.length >= TEST_TASK_ANSWER_OPTIONS_MAX_COUNT) {
    return options
  }

  return [...options, createTestTaskAnswerOption()]
}

export function removeTestTaskAnswerOption(
  options: TestTaskAnswerOptionFormValue[],
  optionKey: string,
): TestTaskAnswerOptionFormValue[] {
  if (options.length <= TEST_TASK_ANSWER_OPTIONS_MIN_COUNT) {
    return options
  }

  return options.filter((option) => option.key !== optionKey)
}

export function updateTestTaskAnswerOptionText(
  options: TestTaskAnswerOptionFormValue[],
  optionKey: string,
  text: string,
): TestTaskAnswerOptionFormValue[] {
  return options.map((option) => (option.key === optionKey ? { ...option, text } : option))
}

export function setTestTaskAnswerOptionCorrect(
  options: TestTaskAnswerOptionFormValue[],
  optionKey: string,
  isCorrect: boolean,
  isMultiple: boolean,
): TestTaskAnswerOptionFormValue[] {
  return options.map((option) => {
    if (option.key === optionKey) {
      return { ...option, isCorrect }
    }

    if (!isMultiple && isCorrect) {
      return { ...option, isCorrect: false }
    }

    return option
  })
}

export function normalizeTestTaskAnswerOptionsForMode(
  options: TestTaskAnswerOptionFormValue[],
  isMultiple: boolean,
): TestTaskAnswerOptionFormValue[] {
  if (isMultiple) {
    return options
  }

  let hasCorrectOption = false

  return options.map((option) => {
    if (!option.isCorrect) {
      return option
    }

    if (!hasCorrectOption) {
      hasCorrectOption = true
      return option
    }

    return { ...option, isCorrect: false }
  })
}
