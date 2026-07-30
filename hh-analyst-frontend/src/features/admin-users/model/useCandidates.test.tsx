import type { ReactNode } from 'react'
import { MemoryRouter } from 'react-router'
import { act, renderHook, waitFor } from '@testing-library/react'
import { server } from '@tests/msw/server'
import { beforeEach, describe, expect, it } from 'vitest'

import { candidateFixture, candidatesFixture } from '../testing/fixtures'
import { createGetCandidatesHandler } from '../testing/handlers'

import { useCandidates } from './useCandidates'

import { toId } from '@/shared/types/ids'

const wrapper = ({ children }: { children: ReactNode }) => {
  return <MemoryRouter>{children}</MemoryRouter>
}

describe('useCandidates', () => {
  beforeEach(() => {
    server.use(createGetCandidatesHandler(candidatesFixture))
  })

  it('добавляет созданных short candidates в общий список как полных кандидатов', async () => {
    const { result } = renderHook(() => useCandidates(), { wrapper })

    await waitFor(() => {
      expect(result.current.candidates).toEqual(candidatesFixture)
    })

    act(() => {
      result.current.handleCandidatesCreated([
        {
          email: 'created@example.com',
          userId: toId(99, 'Candidate'),
        },
      ])
    })

    expect(result.current.candidates).toContainEqual({
      email: 'created@example.com',
      userId: 99,
      firstName: null,
      lastName: null,
      middleName: null,
      age: null,
      university: null,
      selectionResult: 'PENDING',
      totalScore: 0,
    })
  })

  it('не затирает полные данные, если созданный short candidate уже есть в списке', async () => {
    const { result } = renderHook(() => useCandidates(), { wrapper })

    await waitFor(() => {
      expect(result.current.candidates).toEqual(candidatesFixture)
    })

    act(() => {
      result.current.handleCandidatesCreated([
        {
          email: candidateFixture.email,
          userId: candidateFixture.userId,
        },
      ])
    })

    expect(result.current.candidates).toEqual(candidatesFixture)
  })

  it('убирает из списка кандидатов созданных админов', async () => {
    const { result } = renderHook(() => useCandidates(), { wrapper })

    await waitFor(() => {
      expect(result.current.candidates).toEqual(candidatesFixture)
    })

    act(() => {
      result.current.handleAdminsCreated({
        userId: toId(2, 'User'),
        email: ' CANDIDATE2@EXAMPLE.COM ',
      })
    })

    expect(result.current.candidates).toEqual([candidateFixture])
  })
})
