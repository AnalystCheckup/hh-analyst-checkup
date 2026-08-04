import type { SelectedAnswers } from '../types'

import { CacheType, readCache, removeCache, writeCache } from '@/shared/lib/storage'
import type { TestId } from '@/shared/types/ids'

const getStorageKey = (testId: TestId): string => `test-run:${testId.toString()}:answers`

function isSelectedAnswers(value: unknown): value is SelectedAnswers {
  if (typeof value !== 'object' || value === null) {
    return false
  }

  return Object.values(value).every(
    (ids) => Array.isArray(ids) && ids.every((id) => typeof id === 'number'),
  )
}

export function readSavedAnswers(testId: TestId): SelectedAnswers {
  const cached = readCache(getStorageKey(testId), CacheType.LOCAL)

  return isSelectedAnswers(cached) ? cached : {}
}

export function saveAnswers(testId: TestId, answers: SelectedAnswers): void {
  writeCache(getStorageKey(testId), answers, CacheType.LOCAL)
}

export function clearSavedAnswers(testId: TestId): void {
  removeCache(getStorageKey(testId), CacheType.LOCAL)
}
