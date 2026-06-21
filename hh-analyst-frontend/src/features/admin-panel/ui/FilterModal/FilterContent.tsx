import { CheckableChip, ChipsContainer, Flex, NumberInput, Text } from '@hh.ru/magritte-ui'

import { TASK_STATUSES, TASK_TYPES } from '../../model/constants'
import type { Option, Status, Type } from '../../types'

type FilterContentProps = {
  score: string
  setScore: (value: string) => void
  setSelectedTypes: React.Dispatch<React.SetStateAction<Array<Option<Type>>>>
  setSelectedStatuses: React.Dispatch<React.SetStateAction<Array<Option<Status>>>>
}

export function FilterContent({
  score,
  setScore,
  setSelectedTypes,
  setSelectedStatuses,
}: FilterContentProps) {
  return (
    <Flex direction="column" width="100%" gap={25} grow={1}>
      <Flex direction="column" width="100%" gap={10} mx="auto">
        <Text>Тип</Text>
        <ChipsContainer>
          {TASK_TYPES.map((item) => {
            return (
              <CheckableChip
                type="checkbox"
                name="ru"
                value={item.text}
                key={item.value}
                onClick={() => {
                  setSelectedTypes((prev) => (prev.includes(item) ? prev : [...prev, item]))
                }}
              >
                {item.text}
              </CheckableChip>
            )
          })}
        </ChipsContainer>
      </Flex>

      <Flex direction="column" width="100%" gap={10} mx="auto">
        <Text>Статус</Text>
        <ChipsContainer>
          {TASK_STATUSES.map((item) => {
            return (
              <CheckableChip
                type="checkbox"
                name="ru"
                value={item.text}
                key={item.value}
                onClick={() => {
                  setSelectedStatuses((prev) => (prev.includes(item) ? prev : [...prev, item]))
                }}
              >
                {item.text}
              </CheckableChip>
            )
          })}
        </ChipsContainer>
      </Flex>

      <Flex direction="column" gap={10} width="100%" mx="auto">
        <Text>Балл</Text>

        <NumberInput value={score} onChange={setScore} placeholder="От" />
      </Flex>
    </Flex>
  )
}
