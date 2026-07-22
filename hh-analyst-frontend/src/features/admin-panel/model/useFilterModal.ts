import { useState } from 'react'

import type { Status, TaskFilters, Type } from '../types'

import type { SortDirection } from '@/shared/types/filters'

type useFilterModalProps = {
  taskType: Type
  filters: TaskFilters
  onApply: (filters: TaskFilters) => void
  onClose: () => void
}

export function useFilterModal({ taskType, filters, onApply, onClose }: useFilterModalProps) {
  const [status, setStatus] = useState<Status | undefined>(filters.status)
  const [score, setScore] = useState<string>(filters.maxScoreFrom?.toString() ?? '')
  const [sortDirection, setSortDirection] = useState<SortDirection | undefined>(
    filters.sortDirection,
  )
  const [taskOption, setTaskOption] = useState<boolean | undefined>(
    filters.type === 'OPEN' ? filters.withCoding : filters.isMultiple,
  )

  const buildFilters = (): TaskFilters => {
    const commonFilters = {
      ...(status === undefined ? {} : { status }),
      ...(score === '' ? {} : { maxScoreFrom: Number(score) }),
      ...(sortDirection === undefined ? {} : { sortDirection }),
    }

    return taskType === 'OPEN'
      ? {
          type: 'OPEN',
          ...commonFilters,
          ...(taskOption === undefined ? {} : { withCoding: taskOption }),
        }
      : {
          type: 'MCQ',
          ...commonFilters,
          ...(taskOption === undefined ? {} : { isMultiple: taskOption }),
        }
  }

  const handleResetAndClose = () => {
    const emptyFilters: TaskFilters = { type: taskType }

    onApply(emptyFilters)
    setScore('')
    setStatus(undefined)
    setSortDirection(undefined)
    setTaskOption(undefined)
    onClose()
  }

  const handleApplyAndClose = () => {
    onApply(buildFilters())
    onClose()
  }

  return {
    status,
    setStatus,
    score,
    setScore,
    sortDirection,
    setSortDirection,
    taskOption,
    setTaskOption,
    handleResetAndClose,
    handleApplyAndClose,
  }
}
