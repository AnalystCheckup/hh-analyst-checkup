import { afterEach, beforeEach, describe, expect, it } from 'vitest'

import { clearSavedAnswers, readSavedAnswers, saveAnswers } from './answersStorage'

import { toId } from '@/shared/types/ids'

const testIdFixture = toId(701, 'Test')

describe('answersStorage', () => {
  beforeEach(() => {
    localStorage.clear()
  })

  afterEach(() => {
    localStorage.clear()
  })

  it('без сохранённых данных возвращает пустой объект', () => {
    expect(readSavedAnswers(testIdFixture)).toEqual({})
  })

  it('сохраняет и читает ответы по конкретному тесту', () => {
    saveAnswers(testIdFixture, { 1: [10], 2: [20, 30] })

    expect(readSavedAnswers(testIdFixture)).toEqual({ 1: [10], 2: [20, 30] })
  })

  it('хранит ответы разных тестов независимо друг от друга', () => {
    const anotherTestId = toId(702, 'Test')

    saveAnswers(testIdFixture, { 1: [10] })
    saveAnswers(anotherTestId, { 1: [99] })

    expect(readSavedAnswers(testIdFixture)).toEqual({ 1: [10] })
    expect(readSavedAnswers(anotherTestId)).toEqual({ 1: [99] })
  })

  it('игнорирует повреждённые данные в хранилище и возвращает пустой объект', () => {
    localStorage.setItem(
      `test-run:${testIdFixture.toString()}:answers`,
      JSON.stringify({ data: { 1: 'not-an-array' }, savedAt: Date.now() }),
    )

    expect(readSavedAnswers(testIdFixture)).toEqual({})
  })

  it('clearSavedAnswers удаляет сохранённые ответы теста', () => {
    saveAnswers(testIdFixture, { 1: [10] })
    clearSavedAnswers(testIdFixture)

    expect(readSavedAnswers(testIdFixture)).toEqual({})
  })
})
