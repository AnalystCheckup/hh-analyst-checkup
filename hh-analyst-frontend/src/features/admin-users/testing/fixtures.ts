import type { AdminUserResponse, Candidate, ShortCandidate } from '../types'

import { toId } from '@/shared/types/ids'

export const candidateIdFixture = toId(1, 'Candidate')
export const secondCandidateIdFixture = toId(2, 'Candidate')
export const createdCandidateIdFixture = toId(3, 'Candidate')

export const candidateFixture: Candidate = {
  email: 'candidate@example.com',
  userId: candidateIdFixture,
  firstName: 'Иван',
  lastName: 'Иванов',
  middleName: 'Иванович',
  age: 22,
  university: 'МГУ',
  selectionResult: 'PASS',
  totalScore: 45,
}

export const candidatesFixture: [Candidate, Candidate] = [
  candidateFixture,
  {
    userId: secondCandidateIdFixture,
    email: 'candidate2@example.com',
    selectionResult: 'PENDING',
    totalScore: 55,
    firstName: 'Петр',
    lastName: 'Петров',
    middleName: null,
    age: 24,
    university: 'СПбГУ',
  },
]

export const createdCandidateFixture: ShortCandidate = {
  email: 'new-candidate@example.com',
  userId: createdCandidateIdFixture,
}

export const createdAdminFixture: AdminUserResponse = {
  email: 'new-admin@example.com',
  userId: toId(4, 'User'),
}
