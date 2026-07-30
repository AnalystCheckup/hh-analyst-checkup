import { Flex, Tag, Text } from '@hh.ru/magritte-ui'
import { BulletFilledSize16, CheckDoubleOutlinedSize16 } from '@hh.ru/magritte-ui/icon'

import type { DetailedTestTask } from '../../types'

import { TestTaskDetailAnswerOption } from './TestTaskDetailsAnswerOption'

import './TestTaskDetailsView.scss'

type TestTaskDetailsViewProps = {
  task: DetailedTestTask
}

export function TestTaskDetailsView({ task }: TestTaskDetailsViewProps) {
  return (
    <Flex direction="column" gap={28} className="test-task-details">
      <Flex direction="row" gap={8} justify="space-between" align="center">
        <Text typography="title-5-semibold">{task.title}</Text>
        <Flex>
          <Tag
            style={task.isMultiple ? 'accent' : 'special'}
            icon={task.isMultiple ? <CheckDoubleOutlinedSize16 /> : <BulletFilledSize16 />}
          >
            {task.isMultiple ? 'Несколько ответов' : 'Один ответ'}
          </Tag>
        </Flex>
      </Flex>

      <Flex direction="column" gap={12}>
        <Flex align="center" justify="space-between" gap={12}>
          <Text typography="subtitle-2-semibold">Варианты ответа</Text>
          <Tag>Баллы: {task.score}</Tag>
        </Flex>

        <Flex direction="column" gap={8}>
          {task.answerOptions.length === 0 && (
            <Text color="secondary">Варианты ответа отсутствуют</Text>
          )}
          {task.answerOptions.map((option, index) => (
            <TestTaskDetailAnswerOption option={option} index={index} key={option.id} />
          ))}
        </Flex>
      </Flex>
    </Flex>
  )
}
