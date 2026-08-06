import type { KeyboardEvent } from 'react'

import type { TestAnswerOption } from '../types'

import './AnswerOptionRow.scss'

type AnswerOptionRowProps = {
  option: TestAnswerOption
  isSelected: boolean
  isMultiple: boolean
  onSelect: () => void
}

export function AnswerOptionRow({
  option,
  isSelected,
  isMultiple,
  onSelect,
}: AnswerOptionRowProps) {
  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault()
      onSelect()
    }
  }

  return (
    <div
      className={`answer-option-row${isSelected ? ' answer-option-row--selected' : ''}`}
      role={isMultiple ? 'checkbox' : 'radio'}
      aria-checked={isSelected}
      tabIndex={0}
      onClick={onSelect}
      onKeyDown={handleKeyDown}
    >
      {option.text}
    </div>
  )
}
