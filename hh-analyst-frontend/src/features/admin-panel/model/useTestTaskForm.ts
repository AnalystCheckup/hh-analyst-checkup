import { useState } from 'react'

import {
  addTestTaskAnswerOption,
  normalizeTestTaskAnswerOptionsForMode,
  removeTestTaskAnswerOption,
  setTestTaskAnswerOptionCorrect,
  updateTestTaskAnswerOptionText,
} from './testTaskAnswerOptions'
import { createInitialTestTaskFormValues } from './testTaskForm'
import type { TestTaskFormValues, TestTaskValidationErrors } from './testTaskTypes'
import { validateTestTask } from './testTaskValidation'

export function useTestTaskForm(initialValues?: TestTaskFormValues) {
  const [values, setValues] = useState<TestTaskFormValues>(
    initialValues ?? createInitialTestTaskFormValues,
  )
  const [errors, setErrors] = useState<TestTaskValidationErrors>({})

  const setTitle = (title: string) => {
    setValues((currentValues) => ({ ...currentValues, title }))
    setErrors((currentErrors) => ({ ...currentErrors, title: undefined }))
  }

  const setScore = (score: string) => {
    setValues((currentValues) => ({ ...currentValues, score }))
    setErrors((currentErrors) => ({ ...currentErrors, score: undefined }))
  }

  const setIsMultiple = (isMultiple: boolean) => {
    setValues((currentValues) => ({
      ...currentValues,
      isMultiple,
      answerOptions: normalizeTestTaskAnswerOptionsForMode(currentValues.answerOptions, isMultiple),
    }))
    setErrors((currentErrors) => ({ ...currentErrors, answerOptions: undefined }))
  }

  const addAnswerOption = () => {
    setValues((currentValues) => ({
      ...currentValues,
      answerOptions: addTestTaskAnswerOption(currentValues.answerOptions),
    }))
    setErrors((currentErrors) => ({ ...currentErrors, answerOptions: undefined }))
  }

  const removeAnswerOption = (optionKey: string) => {
    setValues((currentValues) => ({
      ...currentValues,
      answerOptions: removeTestTaskAnswerOption(currentValues.answerOptions, optionKey),
    }))
    setErrors((currentErrors) => ({
      ...currentErrors,
      answerOptions: undefined,
      answerOptionTexts: undefined,
    }))
  }

  const updateAnswerOptionText = (optionKey: string, text: string) => {
    setValues((currentValues) => ({
      ...currentValues,
      answerOptions: updateTestTaskAnswerOptionText(currentValues.answerOptions, optionKey, text),
    }))
    setErrors((currentErrors) => ({
      ...currentErrors,
      answerOptionTexts: {
        ...currentErrors.answerOptionTexts,
        [optionKey]: undefined,
      },
    }))
  }

  const setAnswerOptionCorrect = (optionKey: string, isCorrect: boolean) => {
    setValues((currentValues) => ({
      ...currentValues,
      answerOptions: setTestTaskAnswerOptionCorrect(
        currentValues.answerOptions,
        optionKey,
        isCorrect,
        currentValues.isMultiple,
      ),
    }))
    setErrors((currentErrors) => ({ ...currentErrors, answerOptions: undefined }))
  }

  const validate = (): boolean => {
    const validation = validateTestTask(values)
    setErrors(validation.errors)
    return validation.isValid
  }

  const reset = () => {
    setValues(createInitialTestTaskFormValues())
    setErrors({})
  }

  return {
    values,
    errors,
    setValues,
    setTitle,
    setScore,
    setIsMultiple,
    addAnswerOption,
    removeAnswerOption,
    updateAnswerOptionText,
    setAnswerOptionCorrect,
    validate,
    reset,
  }
}

export type TestTaskFormController = ReturnType<typeof useTestTaskForm>
