import type { ChangeEvent } from 'react'
import { Flex, NumberInput, Text, TextArea } from '@hh.ru/magritte-ui'

import type { OpenTaskStepProps } from '../../../model/openTaskTypes'

import './TaskTextStep.scss'

export function TaskMarkingSchemeStep({ values, errors, onChange }: OpenTaskStepProps) {
  return (
    <Flex direction={'column'} gap={24} className="task-text-step">
      <Flex direction="column" gap={12} className="task-text-step__field">
        <Text noWrap typography="label-1-regular">
          Максимальный балл
        </Text>
        <NumberInput
          className="task-text-step__number-control"
          type="number"
          max={100}
          value={values.maxScore.toString()}
          invalid={Boolean(errors.maxScore)}
          errorMessage={errors.maxScore}
          onChange={(value: string) => {
            onChange({
              ...values,
              maxScore: Number(value),
            })
          }}
        />
      </Flex>

      <TextArea
        elevatePlaceholder
        placeholder="Схема оценки"
        className="task-text-step__control"
        value={values.markingScheme}
        rows={6}
        invalid={Boolean(errors.markingScheme)}
        errorMessage={errors.markingScheme}
        onChange={(event: ChangeEvent<HTMLTextAreaElement>) => {
          onChange({
            ...values,
            markingScheme: event.target.value,
          })
        }}
      />
    </Flex>
  )
}
