import type { SelectedAnswers } from '../types'

export type UnsyncedAnswer = {
  taskId: number
  selectedOptionIds: number[]
}

export type MergeAnswersResult = {
  answers: SelectedAnswers
  unsynced: UnsyncedAnswer[]
}

function isSameSelection(a: number[], b: number[]): boolean {
  if (a.length !== b.length) {
    return false
  }

  const sortedA = [...a].sort((x, y) => x - y)
  const sortedB = [...b].sort((x, y) => x - y)

  return sortedA.every((value, index) => value === sortedB[index])
}

export function mergeAnswers(
  serverAnswers: SelectedAnswers,
  localAnswers: SelectedAnswers,
): MergeAnswersResult {
  const answers: SelectedAnswers = { ...serverAnswers }
  const unsynced: UnsyncedAnswer[] = []

  Object.entries(localAnswers).forEach(([key, localSelection]) => {
    const taskId = Number(key)
    const serverSelection = serverAnswers[taskId] ?? []

    if (!isSameSelection(serverSelection, localSelection)) {
      answers[taskId] = localSelection
      unsynced.push({ taskId, selectedOptionIds: localSelection })
    }
  })

  return { answers, unsynced }
}
