import type { SessionAdmin } from '@/entities/session/session-slice'
import type {
  AnswerId,
  AssignmentId,
  CandidateId,
  FileId,
  OpenTaskId,
  ReviewId,
} from '@/shared/types/ids'
import type { SelectionResult } from '@/shared/types/selectionResult'

export type AnswersOfUser = {
  candidateId: CandidateId
  email: string
  firstName: string | null
  lastName: string | null
  answers: Answer[]
}

export type ReviewCandidate = AnswersOfUser & { selectionResult: SelectionResult }

export type CandidateSelectionResult = {
  candidateId: CandidateId
  totalScore: number
  totalMaxScore: number
  percentage: number
  selectionResult: Exclude<SelectionResult, 'PENDING'>
}

export type Answer = {
  answerId: AnswerId
  assignmentId: AssignmentId
  openTaskId: OpenTaskId
  taskTitle: string
  conditionText: string
  withCoding: boolean
  maxScore: number
  markingScheme: string
  answerStatus: 'DRAFT' | 'SUBMITTED' | 'DELETED'
  submittedAt: string
  review: Review | null
  taskFiles: File[]
  files: File[]
}

export type ReviewRequest = {
  score: number
  comment: string
}

export type Review = {
  reviewId: ReviewId
  answerId: AnswerId
  score: number
  comment: string
  reviewedAt: string
  reviewer: SessionAdmin
}

export type File = {
  id: FileId
  originalName: string
  uploadedAt: string
  url: string
}
