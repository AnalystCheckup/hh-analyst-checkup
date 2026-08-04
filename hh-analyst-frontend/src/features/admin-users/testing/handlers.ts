import { http, HttpResponse } from 'msw'

import type { AdminUserResponse, Candidate, ShortCandidate } from '../types'

import { candidatesFixture, createdAdminFixture, createdCandidateFixture } from './fixtures'

type RequestHandlerOptions<TResponse> = {
  body?: TResponse
  status?: number
}

type RequestCapture = {
  onRequest?: () => void
}

export const createGetCandidatesHandler = (candidates: Candidate[] = candidatesFixture) =>
  http.get('*/admin/dashboard/candidates', () => HttpResponse.json(candidates))

export const createSendMagicLinksHandler = ({
  body = [createdCandidateFixture],
  status = 200,
}: RequestHandlerOptions<ShortCandidate[] | null> = {}) =>
  http.post('*/magicLinks/send', () => HttpResponse.json(body, { status }))

export const createSendMagicLinksViaFileHandler = ({
  body = [createdCandidateFixture],
  status = 200,
}: RequestHandlerOptions<ShortCandidate[] | null> = {}) =>
  http.post('*/magicLinks/sendFile', () => HttpResponse.json(body, { status }))

export const createCreateAdminHandler = ({
  body = createdAdminFixture,
  status = 201,
}: RequestHandlerOptions<AdminUserResponse | null> = {}) =>
  http.post('*/admin/users', () => HttpResponse.json(body, { status }))

export const createSetSelectionResultHandler = ({
  onRequest,
  status = 200,
}: RequestCapture & RequestHandlerOptions<null> = {}) =>
  http.patch('*/admin/candidates/:candidateId/selectionResult', () => {
    onRequest?.()
    return HttpResponse.json(null, { status })
  })

export const createDisableCandidateHandler = ({
  onRequest,
  status = 200,
}: RequestCapture & RequestHandlerOptions<null> = {}) =>
  http.patch('*/admin/candidates/:candidateId/disable', () => {
    onRequest?.()
    return HttpResponse.json(null, { status })
  })

export const getCandidatesHandler = createGetCandidatesHandler()
export const sendMagicLinksHandler = createSendMagicLinksHandler()
export const sendMagicLinksViaFileHandler = createSendMagicLinksViaFileHandler()
export const createAdminHandler = createCreateAdminHandler()
export const setSelectionResultHandler = createSetSelectionResultHandler()
export const disableCandidateHandler = createDisableCandidateHandler()

export const adminUsersHandlers = [
  getCandidatesHandler,
  sendMagicLinksHandler,
  sendMagicLinksViaFileHandler,
  createAdminHandler,
  setSelectionResultHandler,
  disableCandidateHandler,
]
