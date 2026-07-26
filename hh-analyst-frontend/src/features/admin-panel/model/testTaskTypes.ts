import type { DetailedTestTask } from '../types'

export type TestTaskAnswerOptionFormValue = {
  key: string
  id?: number
  text: string
  isCorrect: boolean
}

export type TestTaskFormValues = {
  taskType: 'MCQ'
  title: string
  isMultiple: boolean
  score: string
  answerOptions: TestTaskAnswerOptionFormValue[]
}

export type TestTaskAnswerOptionTextErrors = Partial<Record<string, string | undefined>>

export type TestTaskValidationErrors = {
  title?: string | undefined
  score?: string | undefined
  answerOptions?: string | undefined
  answerOptionTexts?: TestTaskAnswerOptionTextErrors | undefined
}

export type TestTaskValidationResult = {
  isValid: boolean
  errors: TestTaskValidationErrors
}

export type TestTaskFormSource = Pick<
  DetailedTestTask,
  'title' | 'isMultiple' | 'score' | 'answerOptions'
>
