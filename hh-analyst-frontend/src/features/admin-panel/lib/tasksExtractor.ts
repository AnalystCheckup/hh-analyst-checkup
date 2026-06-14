import { TASK_STATUSES, TASK_TYPES } from '../model/constants'
import type { Status, Type } from '../types'

export function extractTextType(type: Type): string | undefined {
  return TASK_TYPES.find((elem) => elem.value === type)?.text
}

export function extractTextStatus(type: Status): string | undefined {
  return TASK_STATUSES.find((elem) => elem.value === type)?.text
}
