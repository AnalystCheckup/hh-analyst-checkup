import { Box, Button, Flex, Text } from '@hh.ru/magritte-ui'
import { ClockOutlinedSize24 } from '@hh.ru/magritte-ui/icon'

import { useTestRun } from '../model/useTestRun'
import { useTestTimer } from '../model/useTestTimer'

import { AnswerOptionRow } from './AnswerOptionRow'
import { QuestionNav } from './QuestionNav'

import './TestRun.scss'

import { formatRemainingTime } from '@/features/profile-test-run/lib/formatRemainingTime'
import type { TestId } from '@/shared/types/ids'

type TestRunProps = {
  testId: TestId
}

export function TestRun({ testId }: TestRunProps) {
  const {
    test,
    isLoading,
    error,
    tasks,
    totalCount,
    currentIndex,
    currentTask,
    isLastQuestion,
    answers,
    selectAnswer,
    goToQuestion,
    goNext,
    submit,
  } = useTestRun(testId)

  const { remainingSeconds } = useTestTimer(test?.expiresAt ?? null)

  if (isLoading) {
    return null
  }

  if (error) {
    return (
      <Box aria-live="polite">
        <Text style="negative">{error}</Text>
      </Box>
    )
  }

  if (totalCount === 0 || !currentTask) {
    return (
      <Box>
        <Text style="negative">В этом тесте пока нет вопросов.</Text>
      </Box>
    )
  }

  const selectedOptionIds = answers[currentTask.id] ?? []

  const handleNext = () => {
    if (isLastQuestion) {
      submit()
      return
    }

    goNext()
  }

  return (
    <Flex direction="column" gap={24} className="test-run">
      <Flex align="center" justify="space-between" wrap="wrap" gap={12}>
        <Text typography="title-3-semibold">
          Вопрос {currentIndex + 1} из {totalCount}
        </Text>

        <Box className="test-run__timer">
          <Flex align="center" gap={8}>
            <ClockOutlinedSize24 />
            <Text typography="label-1-regular">{formatRemainingTime(remainingSeconds)}</Text>
          </Flex>
        </Box>
      </Flex>

      <Flex gap={20} align="start" wrap="wrap" className="test-run__body">
        <QuestionNav
          tasks={tasks}
          currentIndex={currentIndex}
          answers={answers}
          onSelect={goToQuestion}
        />

        <Flex direction="column" gap={24} className="test-run__card">
          <Text typography="title-3-semibold">{currentTask.testTask.title}</Text>

          <Flex direction="column" gap={12}>
            {currentTask.testTask.answerOptions.map((option) => (
              <AnswerOptionRow
                key={option.id}
                option={option}
                isMultiple={currentTask.testTask.isMultiple}
                isSelected={selectedOptionIds.includes(option.id)}
                onSelect={() => {
                  selectAnswer(currentTask.id, option.id, currentTask.testTask.isMultiple)
                }}
              />
            ))}
          </Flex>
        </Flex>
      </Flex>

      <Flex justify="end">
        <Button mode="primary" style="accent" size="medium" onClick={handleNext}>
          {isLastQuestion ? 'Отправить' : 'Далее'}
        </Button>
      </Flex>
    </Flex>
  )
}
