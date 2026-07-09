import type { Candidate, ShortCandidate } from '../types'

export const candidateFixture: Candidate = {
  email: 'candidate@example.com',
  userId: 1,
  firstName: 'Иван',
  lastName: 'Иванов',
  selectionResult: 'PASS',
  totalScore: 45,
}

export const candidatesFixture: [Candidate, Candidate] = [
  candidateFixture,
  {
    userId: 2,
    email: 'candidate2@example.com',
    selectionResult: 'PENDING',
    totalScore: 55,
    firstName: 'Петр',
    lastName: 'Петров',
  },
]

export const createdCandidateFixture: ShortCandidate = {
  email: 'new-candidate@example.com',
  userId: 3,
}
