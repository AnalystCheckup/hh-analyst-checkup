import { useEffect, useState } from 'react'

import { disableCandidate } from '../api/admins'
import { getCandidates } from '../api/candidates'
import type { AdminUserResponse, Candidate, SelectionResult, ShortCandidate } from '../types'

import { useCandidatesSearchParams } from './useCandidatesFilters'

import type { CandidateId } from '@/shared/types/ids'

const createCandidateFromShort = (candidate: ShortCandidate): Candidate => ({
  email: candidate.email,
  userId: candidate.userId,
  firstName: null,
  lastName: null,
  middleName: null,
  age: null,
  university: null,
  selectionResult: 'NOT_SUBMITTED',
  totalScore: 0,
})

const normalizeEmail = (email: string): string => email.trim().toLowerCase()

export function useCandidates() {
  const [candidates, setCandidates] = useState<Candidate[]>([])

  const { params } = useCandidatesSearchParams()

  const handleSelectionResultChange = (userId: CandidateId, selectionResult: SelectionResult) => {
    setCandidates((currentCandidates) =>
      currentCandidates.map((candidate) =>
        candidate.userId === userId ? { ...candidate, selectionResult } : candidate,
      ),
    )
  }

  const handleCandidateDisable = async (userId: CandidateId): Promise<void> => {
    await disableCandidate(userId)
    setCandidates((currentCandidates) =>
      currentCandidates.filter((candidate) => candidate.userId !== userId),
    )
  }

  const handleCandidatesCreated = (createdCandidates: ShortCandidate[]) => {
    setCandidates((currentCandidates) => {
      const nextCandidates = [...currentCandidates]

      createdCandidates.forEach((createdCandidate) => {
        const existingCandidateIndex = nextCandidates.findIndex(
          (candidate) =>
            candidate.userId === createdCandidate.userId ||
            normalizeEmail(candidate.email) === normalizeEmail(createdCandidate.email),
        )

        if (existingCandidateIndex === -1) {
          nextCandidates.push(createCandidateFromShort(createdCandidate))
          return
        }

        nextCandidates[existingCandidateIndex] = {
          ...createCandidateFromShort(createdCandidate),
          ...nextCandidates[existingCandidateIndex],
          email: createdCandidate.email,
          userId: createdCandidate.userId,
        }
      })

      return nextCandidates
    })
  }

  const handleAdminsCreated = (admin: AdminUserResponse) => {
    setCandidates((currentCandidates) =>
      currentCandidates.filter(
        (candidate) => normalizeEmail(candidate.email) !== normalizeEmail(admin.email),
      ),
    )
  }

  const loadCandidates = (): void => {
    void getCandidates(params).then(setCandidates)
  }

  useEffect(() => {
    void getCandidates(params).then(setCandidates)
  }, [params])

  return {
    candidates,
    loadCandidates,
    handleAdminsCreated,
    handleCandidateDisable,
    handleCandidatesCreated,
    handleSelectionResultChange,
  }
}
