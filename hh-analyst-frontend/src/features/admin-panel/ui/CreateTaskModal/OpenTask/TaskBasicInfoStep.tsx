import type { ChangeEvent } from 'react'
import { Checkbox, Flex, Input, Text } from '@hh.ru/magritte-ui'

import type { OpenTaskStepProps } from '../../../model/openTaskTypes'

import './TaskBasicInfoStep.scss'

export function TaskBasicInfoStep({ values, errors, onChange }: OpenTaskStepProps) {
  const updateField = (field: keyof typeof values, value: string | number | boolean) => {
    onChange({
      ...values,
      [field]: value,
    })
  }

  return (
    <Flex direction={'column'} gap={28} className="task-basic-info-step">
      <Flex direction="column" gap={8} className="task-basic-info-step__field">
        <Input
          placeholder="Название"
          elevatePlaceholder
          size="large"
          className="task-basic-info-step__control"
          value={values.title}
          invalid={Boolean(errors.title)}
          errorMessage={errors.title}
          onChange={(value) => {
            updateField('title', value)
          }}
        />
      </Flex>

      <Flex direction="column" gap={8} className="task-basic-info-step__field">
        <Text typography="label-1-regular">Формат решения</Text>
        <Flex align="center" gap={8}>
          <Checkbox
            type="checkbox"
            checked={values.withCoding}
            onChange={(event: ChangeEvent<HTMLInputElement>) => {
              updateField('withCoding', event.target.checked)
            }}
          />
          <Text typography="label-2-regular">С кодингом</Text>
        </Flex>
      </Flex>
    </Flex>
  )
}
