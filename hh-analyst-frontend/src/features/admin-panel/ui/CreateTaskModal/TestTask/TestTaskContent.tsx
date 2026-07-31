import { Flex, Input, NumberInput } from '@hh.ru/magritte-ui'

import type { TestTaskFormController } from '../../../model/useTestTaskForm'

import { TestTaskAnswerOptions } from './TestTaskAnswerOptions'

import './TestTaskContent.scss'

type TestTaskContentController = Pick<
  TestTaskFormController,
  | 'values'
  | 'errors'
  | 'setTitle'
  | 'setScore'
  | 'setIsMultiple'
  | 'addAnswerOption'
  | 'removeAnswerOption'
  | 'updateAnswerOptionText'
  | 'setAnswerOptionCorrect'
>

type TestTaskContentProps = {
  form: TestTaskContentController
}

export function TestTaskContent({ form }: TestTaskContentProps) {
  return (
    <Flex direction="column" gap={32} className="test-task-content">
      <Flex gap={16} align="flex-start" className="test-task-content__main-fields">
        <Input
          placeholder="Название"
          value={form.values.title}
          invalid={Boolean(form.errors.title)}
          errorMessage={form.errors.title}
          onChange={form.setTitle}
          size="large"
          elevatePlaceholder
          className="test-task-content__title"
        />
        <NumberInput
          placeholder="Количество баллов"
          value={form.values.score}
          invalid={Boolean(form.errors.score)}
          errorMessage={form.errors.score}
          onChange={form.setScore}
          min={1}
          size="large"
          elevatePlaceholder
          className="test-task-content__score"
        />
      </Flex>

      <TestTaskAnswerOptions
        options={form.values.answerOptions}
        isMultiple={form.values.isMultiple}
        error={form.errors.answerOptions}
        textErrors={form.errors.answerOptionTexts}
        onMultipleChange={form.setIsMultiple}
        onAdd={form.addAnswerOption}
        onRemove={form.removeAnswerOption}
        onTextChange={form.updateAnswerOptionText}
        onCorrectChange={form.setAnswerOptionCorrect}
      />
    </Flex>
  )
}
