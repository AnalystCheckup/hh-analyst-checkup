import { Avatar, Box, Button, Flex, Tag, Text } from '@hh.ru/magritte-ui'
import { ArrowRightOutlinedSize16, CheckOutlinedSize24 } from '@hh.ru/magritte-ui/icon'

import { isTestTimeUp } from '../../lib/isTestTimeUp'
import { getMinutesLabel } from '../../lib/pluralizeMinutes'
import { getQuestionsCountLabel } from '../../lib/pluralizeQuestions'
import type { CandidateTestTask } from '../../types'

import './TestListItem.scss'

type TestListItemProps = {
  test: CandidateTestTask
  onAction: (test: CandidateTestTask) => void
}

export function TestListItem({ test, onAction }: TestListItemProps) {
  const isSubmitted = test.status === 'SUBMITTED'
  const isTimeUp = !isSubmitted && isTestTimeUp(test.expiresAt)
  const isInProgress = test.status === 'IN_PROGRESS' && !isTimeUp

  const handleClick = () => {
    onAction(test)
  }

  return (
    <Flex
      direction={{ xs: 'column', m: 'row' }}
      align={{ xs: 'stretch', m: 'center' }}
      justify="space-between"
      gap={20}
      className="test-list-item"
    >
      <Flex direction="column" gap={0}>
        <Flex align="center" gap={16}>
          <Box width={48} />
          <Flex align="center" gap={8} wrap="wrap">
            <span className="test-list-item__type-badge">
              <Text typography="label-3-regular" style="constant">
                Тестовое
              </Text>
            </span>
            <Tag size="medium" style="neutral">
              {getQuestionsCountLabel(test.questionsCount)}
            </Tag>
            <Tag size="medium" style="neutral">
              {getMinutesLabel(test.durationMinutes)}
            </Tag>
          </Flex>
        </Flex>

        <Flex align="center" gap={16}>
          <Avatar
            mode="icon"
            icon={<CheckOutlinedSize24 initialColor="primary" />}
            style="tertiary"
            shapeCircle
            size={48}
            aria-label="Тестовое задание"
          />
          <Text typography="title-4-semibold">Тестовое задание</Text>
        </Flex>

        <Flex align="center" gap={16}>
          <Box width={48} />
          <Text typography="label-2-regular" style="secondary">
            Вопросы с одним или несколькими правильными ответами
          </Text>
        </Flex>
      </Flex>

      <Box width={200}>
        {isSubmitted ? (
          <Button mode="secondary" size="medium" stretched disabled>
            Выполнено
          </Button>
        ) : isInProgress ? (
          <Button mode="primary" size="medium" stretched onClick={handleClick}>
            <Flex align="center" justify="center" gap={6}>
              Продолжить
              <ArrowRightOutlinedSize16 initialColor="contrast" />
            </Flex>
          </Button>
        ) : (
          <Button mode="primary" style="accent" size="medium" stretched onClick={handleClick}>
            <Flex align="center" justify="center" gap={6}>
              Начать
              <ArrowRightOutlinedSize16 initialColor="contrast" />
            </Flex>
          </Button>
        )}
      </Box>
    </Flex>
  )
}
