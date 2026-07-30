import type { FileResponse, Type } from '../types'

import type { FileId } from '@/shared/types/ids'

export type OpenTaskFormValues = {
  taskType: Type
  title: string
  conditionText: string
  withCoding: boolean
  maxScore: string
  markingScheme: string
  files: File[]
}

export type OpenTaskFieldName = 'title' | 'conditionText' | 'maxScore' | 'markingScheme'

export type OpenTaskValidationErrors = Partial<Record<OpenTaskFieldName, string>>

export type OpenTaskValidationResult = {
  isValid: boolean
  errors: OpenTaskValidationErrors
  message: string | null
}

export type OpenTaskFormPatch = Partial<OpenTaskFormValues>

export type OpenTaskStepProps = {
  values: OpenTaskFormValues
  errors: OpenTaskValidationErrors
  attachedFiles?: FileResponse[] | undefined
  isAttachedFilesLoading?: boolean | undefined
  deletingAttachedFileIds?: FileId[] | undefined
  attachedFilesError?: string | null | undefined
  fileUploadProgress?: number | null | undefined
  onDeleteAttachedFile?: ((fileId: FileId) => void) | undefined
  showFileEmptyStates?: boolean | undefined
  onChange: (patch: OpenTaskFormPatch) => void
}
