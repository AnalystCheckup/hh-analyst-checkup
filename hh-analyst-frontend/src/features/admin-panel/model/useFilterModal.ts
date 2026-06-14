import { useState } from 'react'

import type { Option, Status, Type } from '../types'

type useFilterModalProps = {
  onClose: () => void
}

export function useFilterModal({ onClose }: useFilterModalProps) {
  const [, setSelectedTypes] = useState<Array<Option<Type>>>([])
  const [, setSelectedStatuses] = useState<Array<Option<Status>>>([])

  const [score, setScore] = useState<string>('')

  const handleReset = () => {
    setScore('')
    setSelectedTypes([])
    setSelectedStatuses([])
  }

  const handleResetAndClose = () => {
    handleReset()
    onClose()
  }

  return {
    setSelectedStatuses,
    setSelectedTypes,
    score,
    handleResetAndClose,
    setScore,
  }
}
