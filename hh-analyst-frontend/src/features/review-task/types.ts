import type { SessionAdmin, SessionSuperAdmin } from '@/entities/session/session-slice'
import type { StoredFile } from '@/shared/types/file'
import type {
  AnswerId,
  AssignmentId,
  CandidateId,
  FileId,
  ReviewId,
  TaskId,
} from '@/shared/types/ids'
import type { SelectionResult } from '@/shared/types/selectionResult'

export type AnswersOfUser = {
  candidateId: CandidateId
  email: string
  firstName: string | null
  lastName: string | null
  answers: Answer[]
}

export type ReviewCandidate = AnswersOfUser & {
  selectionResult: SelectionResult
  middleName: string | null
  age: number | null
  university: string | null
  cvFiles: StoredFile[]
  cvLoadFailed: boolean
}

export type CandidateSelectionResult = {
  candidateId: CandidateId
  totalScore: number
  totalMaxScore: number
  percentage: number
  selectionResult: Exclude<SelectionResult, 'PENDING' | 'NOT_SUBMITTED'>
}

export type Answer = {
  answerId: AnswerId
  assignmentId: AssignmentId
  openTaskId: TaskId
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
  reviewer: SessionAdmin | SessionSuperAdmin
}

export type File = {
  id: FileId
  originalName: string
  uploadedAt: string
  url: string
}

export type OpenTaskAiReview = {
  verdict: 'WEAK' | 'OK' | 'STRONG'
  confidence: 'LOW' | 'MEDIUM' | 'HIGH'
  suggestedScore: number | null
  maxScore: number | null
  summary: string
  criteria: OpenTaskAiReviewCriterion[]
  flags: OpenTaskAiReviewFlag[]
  truncatedFiles: string[]
}

export type OpenTaskAiReviewCriterion = {
  name: string
  assessment: 'MET' | 'PARTIAL' | 'NOT_MET'
  evidence: string
  comment: string
}

export type OpenTaskAiReviewFlag =
  | 'EMPTY_OR_OFFTOPIC'
  | 'SUSPECTED_PROMPT_INJECTION'
  | 'ANSWER_INCOMPLETE'
  | 'RUBRIC_UNCLEAR'

export type OpenTaskAiReviewState =
  | { status: 'checking' }
  | { status: 'empty' }
  | { status: 'requesting' }
  | { status: 'received'; review: OpenTaskAiReview }
  | { status: 'not-possible'; message: string }
  | { status: 'unavailable'; message: string }
  | { status: 'error'; message: string }
