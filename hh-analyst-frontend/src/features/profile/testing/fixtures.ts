import type { UpdateProfileRequest } from '../types'
import type { CvFile } from '../types'

import type { SessionUser } from '@/entities/session'
import type { ApiErrorResponse } from '@/shared/api'
import { toId } from '@/shared/types/ids'

export const updateProfileRequestFixture: UpdateProfileRequest = {
  firstName: 'Иван',
  lastName: 'Иванов',
  middleName: 'Иванович',
  birthDate: '2002-04-12',
  universityId: toId(1, 'University'),
}

export const cvFileFixture: CvFile = {
  id: toId(12, 'File'),
  originalName: 'resume.pdf',
  contentType: 'application/pdf',
  sizeBytes: 10240,
  uploadedAt: '2026-06-08T15:20:00Z',
  url: 'http://localhost:9000/school-analyst/resume.pdf',
}

export const secondCvFileFixture: CvFile = {
  id: toId(13, 'File'),
  originalName: 'resume_v2.docx',
  contentType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  sizeBytes: 20480,
  uploadedAt: '2026-06-09T15:20:00Z',
  url: 'http://localhost:9000/school-analyst/resume_v2.docx',
}

export const cvFilesFixture: CvFile[] = [cvFileFixture, secondCvFileFixture]

export const cvUploadErrorFixture: ApiErrorResponse = {
  status: 400,
  error: 'Bad Request',
  message: 'Unsupported file type',
  path: '/api/profile/cv',
  fieldErrors: null,
}

export const sessionUserFixture: SessionUser = {
  firstName: 'Иван',
  lastName: 'Иванов',
  middleName: 'Иванович',
  role: 'CANDIDATE',
  status: 'COMPLETED',
  birthDate: '2002-04-12',
  age: 24,
  universityId: toId(1, 'University'),
  universityName: 'МГУ',
  tokenExpiresAt: '2026-07-03T00:00:00Z',
}

export const updatedSessionUserFixture: SessionUser = {
  ...sessionUserFixture,
  firstName: 'Пётр',
  lastName: 'Петров',
  middleName: null,
  birthDate: '2000-05-20',
  age: 26,
  universityId: toId(2, 'University'),
  universityName: 'СПбГУ',
}
