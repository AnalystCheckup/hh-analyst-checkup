import { act, renderHook, waitFor } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import { saveTestTaskAnswer, startAssignedTest, submitTest } from '../api/test-run.api'
import { readSavedAnswers, saveAnswers } from '../lib/answersStorage'
import {
  assignedTestDetailFixture,
  multipleChoiceTaskFixture,
  singleChoiceTaskFixture,
  testIdFixture,
} from '../testing/fixtures'

import { useTestRun } from './useTestRun'

vi.mock('../api/test-run.api', () => ({
  startAssignedTest: vi.fn(),
  saveTestTaskAnswer: vi.fn(),
  submitTest: vi.fn(),
}))

const mockStartAssignedTest = vi.mocked(startAssignedTest)
const mockSaveTestTaskAnswer = vi.mocked(saveTestTaskAnswer)
const mockSubmitTest = vi.mocked(submitTest)

const saveAnswerResponseFixture = {
  id: 1,
  testTaskAssignmentId: singleChoiceTaskFixture.id,
  selectedOptionIds: [2],
  createdAt: '2026-08-06T12:05:00.000Z',
  updatedAt: '2026-08-06T12:05:00.000Z',
}

describe('useTestRun', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    localStorage.clear()
  })

  it('загружает тест и превращает выбранные варианты в answers', async () => {
    mockStartAssignedTest.mockResolvedValueOnce(assignedTestDetailFixture)

    const { result } = renderHook(() => useTestRun(testIdFixture))

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false)
    })

    expect(result.current.totalCount).toBe(2)
    expect(result.current.currentTask?.id).toBe(singleChoiceTaskFixture.id)
    expect(result.current.answers).toEqual({
      [singleChoiceTaskFixture.id]: [],
      [multipleChoiceTaskFixture.id]: [],
    })
  })

  it('показывает ошибку, если тест не удалось загрузить', async () => {
    mockStartAssignedTest.mockRejectedValueOnce(new Error('network error'))

    const { result } = renderHook(() => useTestRun(testIdFixture))

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false)
    })

    expect(result.current.error).toBe('Не удалось загрузить тест. Попробуйте обновить страницу.')
  })

  it('подмешивает несинхронизированные локальные ответы и отправляет их на backend', async () => {
    saveAnswers(testIdFixture, { [singleChoiceTaskFixture.id]: [2] })
    mockStartAssignedTest.mockResolvedValueOnce(assignedTestDetailFixture)
    mockSaveTestTaskAnswer.mockResolvedValueOnce(saveAnswerResponseFixture)

    const { result } = renderHook(() => useTestRun(testIdFixture))

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false)
    })

    expect(result.current.answers[singleChoiceTaskFixture.id]).toEqual([2])
    await waitFor(() => {
      expect(mockSaveTestTaskAnswer).toHaveBeenCalledWith({
        testTaskAssignmentId: singleChoiceTaskFixture.id,
        selectedOptionIds: [2],
      })
    })
  })

  it('selectAnswer заменяет выбор для вопроса с одним вариантом ответа', async () => {
    mockStartAssignedTest.mockResolvedValueOnce(assignedTestDetailFixture)
    mockSaveTestTaskAnswer.mockResolvedValue(saveAnswerResponseFixture)

    const { result } = renderHook(() => useTestRun(testIdFixture))

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false)
    })

    act(() => {
      result.current.selectAnswer(singleChoiceTaskFixture.id, 1, false)
    })
    act(() => {
      result.current.selectAnswer(singleChoiceTaskFixture.id, 2, false)
    })

    expect(result.current.answers[singleChoiceTaskFixture.id]).toEqual([2])
    expect(readSavedAnswers(testIdFixture)[singleChoiceTaskFixture.id]).toEqual([2])
  })

  it('selectAnswer добавляет и снимает варианты для вопроса с несколькими ответами', async () => {
    mockStartAssignedTest.mockResolvedValueOnce(assignedTestDetailFixture)
    mockSaveTestTaskAnswer.mockResolvedValue(saveAnswerResponseFixture)

    const { result } = renderHook(() => useTestRun(testIdFixture))

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false)
    })

    act(() => {
      result.current.selectAnswer(multipleChoiceTaskFixture.id, 11, true)
    })
    act(() => {
      result.current.selectAnswer(multipleChoiceTaskFixture.id, 13, true)
    })

    expect(result.current.answers[multipleChoiceTaskFixture.id]).toEqual([11, 13])

    act(() => {
      result.current.selectAnswer(multipleChoiceTaskFixture.id, 11, true)
    })

    expect(result.current.answers[multipleChoiceTaskFixture.id]).toEqual([13])
  })

  it('goToQuestion и goNext переключают текущий вопрос в пределах допустимых индексов', async () => {
    mockStartAssignedTest.mockResolvedValueOnce(assignedTestDetailFixture)

    const { result } = renderHook(() => useTestRun(testIdFixture))

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false)
    })

    act(() => {
      result.current.goNext()
    })
    expect(result.current.currentIndex).toBe(1)
    expect(result.current.isLastQuestion).toBe(true)

    act(() => {
      result.current.goNext()
    })
    expect(result.current.currentIndex).toBe(1)

    act(() => {
      result.current.goToQuestion(0)
    })
    expect(result.current.currentIndex).toBe(0)

    act(() => {
      result.current.goToQuestion(99)
    })
    expect(result.current.currentIndex).toBe(0)
  })

  it('submit ждёт сохранения ответов, отправляет тест и очищает локальный кэш', async () => {
    mockStartAssignedTest.mockResolvedValueOnce(assignedTestDetailFixture)
    mockSaveTestTaskAnswer.mockResolvedValue(saveAnswerResponseFixture)
    mockSubmitTest.mockResolvedValueOnce(undefined)

    const { result } = renderHook(() => useTestRun(testIdFixture))

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false)
    })

    act(() => {
      result.current.selectAnswer(singleChoiceTaskFixture.id, 2, false)
    })

    await act(async () => {
      await result.current.submit()
    })

    expect(mockSubmitTest).toHaveBeenCalledWith(testIdFixture)
    expect(result.current.isSubmitted).toBe(true)
    expect(readSavedAnswers(testIdFixture)).toEqual({})
  })

  it('submit показывает ошибку и не отправляет тест, если сохранение ответов не удалось даже после повтора', async () => {
    mockStartAssignedTest.mockResolvedValueOnce(assignedTestDetailFixture)
    mockSaveTestTaskAnswer.mockRejectedValue(new Error('save failed'))

    const { result } = renderHook(() => useTestRun(testIdFixture))

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false)
    })

    act(() => {
      result.current.selectAnswer(singleChoiceTaskFixture.id, 2, false)
    })

    await act(async () => {
      await result.current.submit()
    })

    expect(result.current.submitError).toBe(
      'Не удалось сохранить часть ответов. Проверьте подключение к интернету и попробуйте снова.',
    )
    expect(mockSubmitTest).not.toHaveBeenCalled()
    expect(result.current.isSubmitted).toBe(false)
  })

  it('submit показывает ошибку, если backend вернул ошибку при отправке теста', async () => {
    mockStartAssignedTest.mockResolvedValueOnce(assignedTestDetailFixture)
    mockSubmitTest.mockRejectedValueOnce(new Error('submit failed'))

    const { result } = renderHook(() => useTestRun(testIdFixture))

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false)
    })

    await act(async () => {
      await result.current.submit()
    })

    expect(result.current.submitError).toBe('Не удалось отправить тест. Попробуйте снова.')
    expect(result.current.isSubmitted).toBe(false)
  })
})
