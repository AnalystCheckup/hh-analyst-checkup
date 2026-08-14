import { useCallback, useEffect, useState } from 'react'

import { disableCandidate } from '../api/admins'
import { getCandidates } from '../api/candidates'
import type { AdminUserResponse, Candidate, SelectionResult, ShortCandidate } from '../types'

import { useCandidatesSearchParams } from './useCandidatesFilters'

import { getErrorMessage } from '@/shared/lib/errors'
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
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const { status, sortBy, sortDirection } = useCandidatesSearchParams()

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

  const loadCandidates = useCallback((): void => {
    setIsLoading(true)
    setError(null)

    void getCandidates({ status, sortBy, sortDirection: sortBy ? sortDirection : undefined })
      .then(setCandidates)
      .catch((requestError: unknown) => {
        setCandidates([])
        setError(getErrorMessage(requestError, 'Не удалось загрузить список кандидатов.'))
      })
      .finally(() => {
        setIsLoading(false)
      })
  }, [sortBy, sortDirection, status])

  useEffect(() => {
    // Initial list loading synchronizes the screen with the current URL filters.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    loadCandidates()
  }, [loadCandidates])

  return {
    candidates,
    isLoading,
    error,
    loadCandidates,
    handleAdminsCreated,
    handleCandidateDisable,
    handleCandidatesCreated,
    handleSelectionResultChange,
  }
}
