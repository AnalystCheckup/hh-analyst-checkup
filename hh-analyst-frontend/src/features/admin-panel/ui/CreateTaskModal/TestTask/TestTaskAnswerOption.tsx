import { type KeyboardEvent, type MouseEvent } from 'react'
import { Button, Flex, TextArea } from '@hh.ru/magritte-ui'
import {
  CheckCircleFilledSize24,
  CheckCircleOutlinedSize24,
  TrashOutlinedSize24,
} from '@hh.ru/magritte-ui/icon'

import type { TestTaskAnswerOptionFormValue } from '../../../model/testTaskTypes'

type TestTaskAnswerOptionProps = {
  index: number
  option: TestTaskAnswerOptionFormValue
  textError?: string | undefined
  canDelete: boolean
  onTextChange: (text: string) => void
  onCorrectChange: (isCorrect: boolean) => void
  onDelete: () => void
}

export function TestTaskAnswerOption({
  index,
  option,
  textError,
  canDelete,
  onTextChange,
  onCorrectChange,
  onDelete,
}: TestTaskAnswerOptionProps) {
  const optionNumber = index + 1

  const isNestedControl = (target: EventTarget): boolean =>
    target instanceof HTMLElement && Boolean(target.closest('[data-answer-option-control]'))

  const handleOptionClick = (event: MouseEvent<HTMLDivElement>): void => {
    if (isNestedControl(event.target)) {
      return
    }

    onCorrectChange(!option.isCorrect)
  }

  const handleOptionKeyDown = (event: KeyboardEvent<HTMLDivElement>): void => {
    if (isNestedControl(event.target)) {
      return
    }

    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault()
      onCorrectChange(!option.isCorrect)
    }
  }

  return (
    <Flex
      align="center"
      gap={12}
      role="checkbox"
      tabIndex={0}
      aria-checked={option.isCorrect}
      aria-label={`Вариант ${optionNumber.toString()} — правильный ответ`}
      onClick={handleOptionClick}
      onKeyDown={handleOptionKeyDown}
      className={`test-task-answer-option${
        option.isCorrect ? ' test-task-answer-option--correct' : ''
      }`}
    >
      <span className="test-task-answer-option__number" aria-hidden="true">
        {optionNumber}
      </span>

      <Flex className="test-task-answer-option__input" data-answer-option-control>
        <TextArea
          value={option.text}
          placeholder={`Вариант ответа ${optionNumber.toString()}`}
          aria-label={`Текст варианта ответа ${optionNumber.toString()}`}
          invalid={Boolean(textError)}
          errorMessage={textError}
          layout="hug"
          size="small"
          minHeight={40}
          onChange={(event) => {
            onTextChange(event.currentTarget.value)
          }}
        />
      </Flex>

      <Flex className="test-task-answer-option__correct-indicator" aria-hidden="true">
        {option.isCorrect ? (
          <CheckCircleFilledSize24 initialColor="positive" />
        ) : (
          <CheckCircleOutlinedSize24 initialColor="secondary" />
        )}
      </Flex>

      <Flex data-answer-option-control className="test-task-answer-option__delete-control">
        <Button
          mode="tertiary"
          style="neutral"
          icon={<TrashOutlinedSize24 initialColor="secondary" />}
          disabled={!canDelete}
          onClick={onDelete}
          className="test-task-answer-option__delete"
        >
          <span className="test-task-answer-option__visually-hidden">
            Удалить вариант ответа {optionNumber}
          </span>
        </Button>
      </Flex>
    </Flex>
  )
}
