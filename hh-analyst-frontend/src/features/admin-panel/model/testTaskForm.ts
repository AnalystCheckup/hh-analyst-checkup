import type { TestTaskRequest } from '../types'

import { createTestTaskAnswerOption } from './testTaskAnswerOptions'
import type { TestTaskFormSource, TestTaskFormValues } from './testTaskTypes'

export function createInitialTestTaskFormValues(): TestTaskFormValues {
  return {
    taskType: 'MCQ',
    title: '',
    isMultiple: false,
    score: '',
    answerOptions: [createTestTaskAnswerOption(), createTestTaskAnswerOption()],
  }
}

export function getTestTaskFormValues(task: TestTaskFormSource): TestTaskFormValues {
  return {
    taskType: 'MCQ',
    title: task.title,
    isMultiple: task.isMultiple,
    score: task.score.toString(),
    answerOptions: task.answerOptions.map((option) =>
      createTestTaskAnswerOption({
        id: option.id,
        text: option.text,
        isCorrect: option.isCorrect,
      }),
    ),
  }
}

export function getTestTaskRequest(values: TestTaskFormValues): TestTaskRequest {
  return {
    title: values.title.trim(),
    isMultiple: values.isMultiple,
    score: Number(values.score),
    answerOptions: values.answerOptions.map(({ id, text, isCorrect }) => ({
      ...(id === undefined ? {} : { id }),
      text: text.trim(),
      isCorrect,
    })),
  }
}
