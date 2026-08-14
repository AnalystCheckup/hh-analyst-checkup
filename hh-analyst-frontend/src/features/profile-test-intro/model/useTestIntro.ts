import { useCallback, useEffect, useState } from 'react'

import { getAssignedTasks } from '@/features/profile-tasks/api/tasks.api'
import { mapTestResponseToCandidateTestTask } from '@/features/profile-tasks/lib/mapAssignedTask'
import type { CandidateTestTask } from '@/features/profile-tasks/types'
import { getErrorMessage } from '@/shared/lib/errors'
import type { TestId } from '@/shared/types/ids'

export function useTestIntro(testId: TestId) {
  const [test, setTest] = useState<CandidateTestTask | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const loadTest = useCallback(async () => {
    setIsLoading(true)
    setError(null)

    try {
      const { tests } = await getAssignedTasks()
      const found = tests.find((item) => item.id === testId) ?? null

      setTest(found ? mapTestResponseToCandidateTestTask(found) : null)
    } catch (requestError) {
      setError(
        getErrorMessage(requestError, 'Не удалось загрузить тест. Попробуйте обновить страницу.'),
      )
    } finally {
      setIsLoading(false)
    }
  }, [testId])

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void loadTest()
  }, [loadTest])

  return { test, isLoading, error, reload: loadTest }
}
