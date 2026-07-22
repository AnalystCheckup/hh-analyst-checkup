import { CheckableChip, ChipsContainer, Flex, NumberInput, Text } from '@hh.ru/magritte-ui'

import { TASK_STATUSES } from '../../model/constants'
import type { Status, Type } from '../../types'

import type { SortDirection } from '@/shared/types/filters'

type FilterContentProps = {
  score: string
  setScore: (value: string) => void
  status: Status | undefined
  setStatus: (value: Status | undefined) => void
  sortDirection: SortDirection | undefined
  setSortDirection: (value: SortDirection | undefined) => void
  taskType: Type
  taskOption: boolean | undefined
  setTaskOption: (value: boolean | undefined) => void
}

export function FilterContent({
  score,
  setScore,
  status,
  setStatus,
  sortDirection,
  setSortDirection,
  taskType,
  taskOption,
  setTaskOption,
}: FilterContentProps) {
  return (
    <Flex direction="column" width="100%" gap={25} grow={1}>
      <Flex direction="column" width="100%" gap={10} mx="auto">
        <Text>Статус</Text>
        <ChipsContainer>
          {TASK_STATUSES.map((item) => {
            return (
              <CheckableChip
                type="radio"
                name="task-status"
                value={item.value}
                key={item.value}
                checked={status === item.value}
                onChange={() => {
                  setStatus(status === item.value ? undefined : item.value)
                }}
              >
                {item.text}
              </CheckableChip>
            )
          })}
        </ChipsContainer>
      </Flex>

      <Flex direction="column" width="100%" gap={10} mx="auto">
        <Text>Сортировка</Text>
        <ChipsContainer>
          <CheckableChip
            type="radio"
            name="task-sort-direction"
            value="DESC"
            checked={sortDirection === 'DESC'}
            onChange={() => {
              setSortDirection(sortDirection === 'DESC' ? undefined : 'DESC')
            }}
          >
            Сначала новые
          </CheckableChip>
          <CheckableChip
            type="radio"
            name="task-sort-direction"
            value="ASC"
            checked={sortDirection === 'ASC'}
            onChange={() => {
              setSortDirection(sortDirection === 'ASC' ? undefined : 'ASC')
            }}
          >
            Сначала старые
          </CheckableChip>
        </ChipsContainer>
      </Flex>

      <Flex direction="column" width="100%" gap={10} mx="auto">
        <Text>{taskType === 'OPEN' ? 'Наличие кодинга' : 'Количество ответов'}</Text>
        <ChipsContainer>
          <CheckableChip
            type="radio"
            name="task-option"
            value="false"
            checked={taskOption === false}
            onChange={() => {
              setTaskOption(taskOption === false ? undefined : false)
            }}
          >
            {taskType === 'OPEN' ? 'Без кодинга' : 'Один ответ'}
          </CheckableChip>
          <CheckableChip
            type="radio"
            name="task-option"
            value="true"
            checked={taskOption === true}
            onChange={() => {
              setTaskOption(taskOption === true ? undefined : true)
            }}
          >
            {taskType === 'OPEN' ? 'С кодингом' : 'Несколько ответов'}
          </CheckableChip>
        </ChipsContainer>
      </Flex>

      <Flex direction="column" gap={10} width="100%" mx="auto">
        <Text>Балл</Text>

        <NumberInput value={score} onChange={setScore} placeholder="От" />
      </Flex>
    </Flex>
  )
}
