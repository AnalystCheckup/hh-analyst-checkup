import { Flex, NumberInput } from '@hh.ru/magritte-ui'

import type { OpenTaskStepProps } from '../../../model/openTaskTypes'

import { TaskMarkdownEditor } from './TaskMarkdownEditor'

import './TaskTextStep.scss'

export function TaskMarkingSchemeStep({ values, errors, onChange }: OpenTaskStepProps) {
  return (
    <Flex direction={'column'} gap={24} className="task-text-step">
      <Flex direction="column" gap={12} className="task-text-step__field">
        <NumberInput
          className="task-text-step__number-control"
          placeholder="Максимальный балл"
          elevatePlaceholder
          min={1}
          max={100}
          size="large"
          value={values.maxScore}
          invalid={Boolean(errors.maxScore)}
          errorMessage={errors.maxScore}
          onChange={(value: string) => {
            onChange({ maxScore: value })
          }}
        />
      </Flex>

      <TaskMarkdownEditor
        value={values.markingScheme}
        placeholder="Схема оценки"
        rows={6}
        invalid={Boolean(errors.markingScheme)}
        errorMessage={errors.markingScheme}
        emptyPreviewMessage="Здесь появится отформатированная схема оценки"
        onChange={(markingScheme) => {
          onChange({ markingScheme })
        }}
      />
    </Flex>
  )
}
