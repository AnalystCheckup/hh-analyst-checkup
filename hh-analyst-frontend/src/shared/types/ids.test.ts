import { describe, expect, expectTypeOf, it } from 'vitest'

import type { CandidateId, OpenTaskId } from './ids'
import { parsePositiveId, toId } from './ids'

describe('branded ids', () => {
  it('сохраняет разные доменные типы для одинаковых чисел', () => {
    const candidateId = toId(1, 'Candidate')
    const taskId = toId(1, 'OpenTask')

    expectTypeOf(candidateId).toEqualTypeOf<CandidateId>()
    expectTypeOf(taskId).toEqualTypeOf<OpenTaskId>()
    expectTypeOf(candidateId).not.toEqualTypeOf<OpenTaskId>()
    expect(candidateId).toBe(taskId)
  })

  it('валидирует route-параметр до создания branded id', () => {
    expect(parsePositiveId('42', 'Assignment')).toBe(42)
    expect(parsePositiveId('0', 'Assignment')).toBeNull()
    expect(parsePositiveId('wrong', 'Assignment')).toBeNull()
    expect(parsePositiveId(undefined, 'Assignment')).toBeNull()
  })
})
