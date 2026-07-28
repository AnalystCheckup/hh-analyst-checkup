import { Flex, Text, useBreakpoint } from '@hh.ru/magritte-ui'
import { CheckOutlinedSize24 } from '@hh.ru/magritte-ui/icon'

import type { TestAnswerOption } from '../../types'

type TestTaskDetailsAnswerOption = {
  option: TestAnswerOption
  index: number
}

export function TestTaskDetailAnswerOption({ option, index }: TestTaskDetailsAnswerOption) {
  const isMobile = useBreakpoint().isMobile

  return (
    <Flex
      key={option.id}
      align={isMobile ? 'flex-start' : 'center'}
      gap={isMobile ? 12 : 24}
      direction={isMobile ? 'column-reverse' : 'row'}
      justify={isMobile ? 'flex-start' : 'space-between'}
      className={`test-task-details__answer${
        option.isCorrect ? ' test-task-details__answer--correct' : ''
      }`}
    >
      <Flex gap={12} align="center" className="test-task-details__answer-content">
        <Text className="test-task-details__answer-number">{index + 1}</Text>
        <Text className="test-task-details__answer-text">{option.text}</Text>
      </Flex>

      {option.isCorrect && (
        <Flex>
          <CheckOutlinedSize24 initialColor={'positive'} />
        </Flex>
      )}
    </Flex>
  )
}
