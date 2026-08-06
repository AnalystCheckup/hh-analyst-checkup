export type SaveAnswerFn = (
  taskAssignmentId: number,
  selectedOptionIds: number[],
) => Promise<unknown>

export type AnswerSaveQueue = {
  enqueue: (taskAssignmentId: number, selectedOptionIds: number[]) => void
  waitForAll: () => Promise<void>
  getFailedTaskAssignmentIds: () => number[]
  retryFailed: () => Promise<void>
}

export function createAnswerSaveQueue(saveAnswer: SaveAnswerFn): AnswerSaveQueue {
  const chains = new Map<number, Promise<void>>()
  const failedPayloads = new Map<number, number[]>()

  function enqueue(taskAssignmentId: number, selectedOptionIds: number[]): void {
    const previous = chains.get(taskAssignmentId) ?? Promise.resolve()

    const next = previous.then(() =>
      saveAnswer(taskAssignmentId, selectedOptionIds)
        .then(() => {
          failedPayloads.delete(taskAssignmentId)
        })
        .catch(() => {
          failedPayloads.set(taskAssignmentId, selectedOptionIds)
        }),
    )

    chains.set(taskAssignmentId, next)
  }

  async function waitForAll(): Promise<void> {
    await Promise.all(Array.from(chains.values()))
  }

  function getFailedTaskAssignmentIds(): number[] {
    return Array.from(failedPayloads.keys())
  }

  async function retryFailed(): Promise<void> {
    Array.from(failedPayloads.entries()).forEach(([taskAssignmentId, selectedOptionIds]) => {
      enqueue(taskAssignmentId, selectedOptionIds)
    })

    await waitForAll()
  }

  return { enqueue, waitForAll, getFailedTaskAssignmentIds, retryFailed }
}
