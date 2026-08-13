import { useNavigate } from 'react-router'
import { Button, Flex, Tag, Text } from '@hh.ru/magritte-ui'
import { ExclamationTriangleOutlinedSize24 } from '@hh.ru/magritte-ui/icon'

import { useTestIntro } from '../model/useTestIntro'

import './TestIntro.scss'

import { getMinutesLabel } from '@/features/profile-tasks/lib/pluralizeMinutes'
import { getQuestionsCountLabel } from '@/features/profile-tasks/lib/pluralizeQuestions'
import type { TestId } from '@/shared/types/ids'

type TestIntroProps = {
  testId: TestId
}

export function TestIntro({ testId }: TestIntroProps) {
  const navigate = useNavigate()
  const { test } = useTestIntro(testId)

  const handleStart = () => {
    void navigate(`/profile/tests/${testId.toString()}/run`)
  }

  return (
    <Flex direction="column" gap={20} className="test-intro">
      <Flex align="center" gap={8} wrap="wrap">
        <span className="test-intro__type-badge">
          <Text typography="label-3-regular" style="constant">
            Тестовое
          </Text>
        </span>
        <Tag size="medium" style="neutral">
          {getQuestionsCountLabel(test?.questionsCount ?? 0)}
        </Tag>
        <Tag size="medium" style="neutral">
          {getMinutesLabel(test?.durationMinutes ?? 0)}
        </Tag>
      </Flex>

      <Text typography="title-3-semibold">Тестовое задание</Text>
      <Text style="secondary">Вопросы с одним или несколькими правильными ответами</Text>

      <Flex align="center" gap={12} className="test-intro__warning">
        <ExclamationTriangleOutlinedSize24 />
        <Flex direction="column" gap={4}>
          <Text typography="label-2-regular">Тест ограничен по времени.</Text>
          <Text typography="label-2-regular">
            Таймер запускается сразу после нажатия кнопки «Начать выполнение теста» — по истечении
            времени ответы отправятся автоматически.
          </Text>
        </Flex>
      </Flex>

      <Flex justify="center">
        <Button mode="primary" style="accent" size="medium" onClick={handleStart}>
          Начать выполнение теста
        </Button>
      </Flex>
    </Flex>
  )
}
