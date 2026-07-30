import type {
  OpenTaskFormValues,
  OpenTaskValidationErrors,
  OpenTaskValidationResult,
} from './openTaskTypes'

const REQUIRED_FIELD_MESSAGE = 'Обязательное поле'
const MAX_SCORE_LIMIT = 100

function isBlank(value: string): boolean {
  return value.trim().length === 0
}

function validateRequiredOpenTaskFields(values: OpenTaskFormValues): OpenTaskValidationErrors {
  const errors: OpenTaskValidationErrors = {}
  const maxScore = Number(values.maxScore)

  if (isBlank(values.title)) {
    errors.title = REQUIRED_FIELD_MESSAGE
  }

  if (isBlank(values.conditionText)) {
    errors.conditionText = REQUIRED_FIELD_MESSAGE
  }

  if (isBlank(values.maxScore) || !Number.isFinite(maxScore) || maxScore <= 0) {
    errors.maxScore = 'Укажите число больше 0'
  } else if (maxScore > MAX_SCORE_LIMIT) {
    errors.maxScore = `Максимальный балл не может быть больше ${MAX_SCORE_LIMIT.toString()}`
  }

  if (isBlank(values.markingScheme)) {
    errors.markingScheme = REQUIRED_FIELD_MESSAGE
  }

  return errors
}

function buildValidationResult(
  errors: OpenTaskValidationErrors,
  message: string,
): OpenTaskValidationResult {
  return {
    isValid: Object.keys(errors).length === 0,
    errors,
    message: Object.keys(errors).length > 0 ? message : null,
  }
}

export function validateOpenTaskForSave(values: OpenTaskFormValues): OpenTaskValidationResult {
  return buildValidationResult(
    validateRequiredOpenTaskFields(values),
    'Недостаточно данных для сохранения. Заполните обязательные поля.',
  )
}

export function validateOpenTaskForPublish(values: OpenTaskFormValues): OpenTaskValidationResult {
  return buildValidationResult(
    validateRequiredOpenTaskFields(values),
    'Недостаточно данных для публикации. Заполните обязательные поля.',
  )
}
