import type { ChangeEvent } from 'react'
import { Flex, TextArea } from '@hh.ru/magritte-ui'

import type { OpenTaskStepProps } from '../../../model/openTaskTypes'

import './TaskTextStep.scss'

export function TaskContentStep({ values, errors, onChange }: OpenTaskStepProps) {
  return (
    <Flex direction={'column'} gap={12} className="task-text-step">
      <TextArea
        placeholder="Условие задачи"
        elevatePlaceholder
        className="task-text-step__control"
        value={values.conditionText}
        rows={8}
        invalid={Boolean(errors.conditionText)}
        errorMessage={errors.conditionText}
        onChange={(event: ChangeEvent<HTMLTextAreaElement>) => {
          onChange({
            ...values,
            conditionText: event.target.value,
          })
        }}
      />
    </Flex>
  )
}
