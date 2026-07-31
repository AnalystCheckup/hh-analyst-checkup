import type { CreateOpenTaskRequest, OpenTaskSubmitValues } from '../types'

import type { OpenTaskFormValues } from './openTaskTypes'

type OpenTaskFormSource = Pick<
  OpenTaskFormValues,
  'title' | 'conditionText' | 'withCoding' | 'markingScheme'
> & {
  maxScore: number
}

export const OPEN_TASK_FORM_INITIAL_VALUES: OpenTaskFormValues = {
  taskType: 'OPEN',
  title: '',
  conditionText: '',
  withCoding: true,
  maxScore: '',
  markingScheme: '',
  files: [],
}

export function getCreateOpenTaskRequest(values: OpenTaskFormValues): CreateOpenTaskRequest {
  return {
    title: values.title,
    conditionText: values.conditionText,
    withCoding: values.withCoding,
    maxScore: Number(values.maxScore),
    markingScheme: values.markingScheme,
  }
}

export function getOpenTaskFormValuesFromDetailedTask(
  task: OpenTaskFormSource,
): OpenTaskFormValues {
  return {
    taskType: 'OPEN',
    title: task.title,
    conditionText: task.conditionText,
    withCoding: task.withCoding,
    maxScore: task.maxScore.toString(),
    markingScheme: task.markingScheme,
    files: [],
  }
}

export function getTaskFilesForUpload(values: OpenTaskFormValues): File[] {
  return values.files
}

export function getSaveOpenTaskRequest(values: OpenTaskFormValues): CreateOpenTaskRequest {
  return getCreateOpenTaskRequest(values)
}

export function getPublishOpenTaskValues(values: OpenTaskFormValues): OpenTaskSubmitValues {
  return {
    task: getCreateOpenTaskRequest(values),
    files: getTaskFilesForUpload(values),
  }
}
