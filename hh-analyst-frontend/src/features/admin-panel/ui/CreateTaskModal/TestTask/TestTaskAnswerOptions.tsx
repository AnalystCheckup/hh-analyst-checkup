import type { ChangeEvent } from 'react'
import { Button, Checkbox, Flex, Text, useBreakpoint } from '@hh.ru/magritte-ui'
import { PlusOutlinedSize16 } from '@hh.ru/magritte-ui/icon'

import {
  TEST_TASK_ANSWER_OPTIONS_MAX_COUNT,
  TEST_TASK_ANSWER_OPTIONS_MIN_COUNT,
} from '../../../model/testTaskAnswerOptions'
import type {
  TestTaskAnswerOptionFormValue,
  TestTaskAnswerOptionTextErrors,
} from '../../../model/testTaskTypes'

import { TestTaskAnswerOption } from './TestTaskAnswerOption'

import './TestTaskAnswerOptions.scss'

type TestTaskAnswerOptionsProps = {
  options: TestTaskAnswerOptionFormValue[]
  isMultiple: boolean
  error?: string | undefined
  textErrors?: TestTaskAnswerOptionTextErrors | undefined
  onMultipleChange: (isMultiple: boolean) => void
  onAdd: () => void
  onRemove: (optionKey: string) => void
  onTextChange: (optionKey: string, text: string) => void
  onCorrectChange: (optionKey: string, isCorrect: boolean) => void
}

export function TestTaskAnswerOptions({
  options,
  isMultiple,
  error,
  textErrors = {},
  onMultipleChange,
  onAdd,
  onRemove,
  onTextChange,
  onCorrectChange,
}: TestTaskAnswerOptionsProps) {
  const isMobile = useBreakpoint().isMobile
  const canAdd = options.length < TEST_TASK_ANSWER_OPTIONS_MAX_COUNT
  const canDelete = options.length > TEST_TASK_ANSWER_OPTIONS_MIN_COUNT

  return (
    <Flex
      direction="column"
      gap={20}
      className="test-task-answer-options"
      role="region"
      aria-labelledby="test-task-answer-options-title"
    >
      <Flex
        align="center"
        justify="space-between"
        gap={16}
        className="test-task-answer-options__header"
      >
        <Flex direction="column" gap={4} className="test-task-answer-options__heading">
          <Text id="test-task-answer-options-title" typography="subtitle-1-semibold">
            Варианты ответа
          </Text>

          <Text typography="label-3-regular" color="secondary">
            {options.length} из {TEST_TASK_ANSWER_OPTIONS_MAX_COUNT}
          </Text>
        </Flex>
        <Flex gap={20} className="test-task-answer-options__controls">
          <label className="test-task-answer-options__multiple" htmlFor="test-task-is-multiple">
            <Checkbox
              id="test-task-is-multiple"
              type="checkbox"
              checked={isMultiple}
              aria-label="Разрешить несколько правильных ответов"
              onChange={(event: ChangeEvent<HTMLInputElement>) => {
                onMultipleChange(event.target.checked)
              }}
            />
            <Text typography="label-3-regular" className="test-task-answer-options__multiple-title">
              Несколько правильных ответов
            </Text>
          </label>
          <Button
            mode={isMobile ? 'tertiary' : 'secondary'}
            style="accent"
            icon={<PlusOutlinedSize16 initialColor="accent" />}
            aria-label="Добавить вариант"
            title="Добавить вариант ответа"
            disabled={!canAdd}
            onClick={onAdd}
          >
            {isMobile ? 'Добавить вариант' : undefined}
          </Button>
        </Flex>
      </Flex>

      <Flex direction="column" gap={10}>
        {options.map((option, index) => (
          <TestTaskAnswerOption
            key={option.key}
            index={index}
            option={option}
            textError={textErrors[option.key]}
            canDelete={canDelete}
            onTextChange={(text) => {
              onTextChange(option.key, text)
            }}
            onCorrectChange={(isCorrect) => {
              onCorrectChange(option.key, isCorrect)
            }}
            onDelete={() => {
              onRemove(option.key)
            }}
          />
        ))}
      </Flex>

      {error ? (
        <Text color="negative" typography="label-2-regular" role="alert">
          {error}
        </Text>
      ) : null}
    </Flex>
  )
}
