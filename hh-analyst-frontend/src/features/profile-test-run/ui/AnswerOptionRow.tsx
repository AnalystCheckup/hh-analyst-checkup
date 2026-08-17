import type { ChangeEvent } from 'react'
import { CheckableCard, Checkbox, Radio } from '@hh.ru/magritte-ui'

import type { TestAnswerOption } from '../types'

import './AnswerOptionRow.scss'

type AnswerOptionRowProps = {
  option: TestAnswerOption
  isSelected: boolean
  isMultiple: boolean
  groupName: string
  onSelect: () => void
}

export function AnswerOptionRow({
  option,
  isSelected,
  isMultiple,
  groupName,
  onSelect,
}: AnswerOptionRowProps) {
  const handleChange = (_event: ChangeEvent<HTMLInputElement>) => {
    onSelect()
  }

  return (
    <CheckableCard
      type={isMultiple ? 'checkbox' : 'radio'}
      name={groupName}
      checked={isSelected}
      onChange={handleChange}
      padding={16}
      borderRadius={12}
    >
      <div className="answer-option-row">
        {isMultiple ? (
          <Checkbox checked={isSelected} readOnly tabIndex={-1} aria-hidden="true" />
        ) : (
          <Radio checked={isSelected} readOnly tabIndex={-1} aria-hidden="true" />
        )}
        <span className="answer-option-row__text">{option.text}</span>
      </div>
    </CheckableCard>
  )
}
