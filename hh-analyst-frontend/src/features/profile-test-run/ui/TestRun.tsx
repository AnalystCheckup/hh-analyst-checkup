import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router'
import { Box, Button, Flex, Text } from '@hh.ru/magritte-ui'
import { ClockOutlinedSize24 } from '@hh.ru/magritte-ui/icon'

import { useTestRun } from '../model/useTestRun'
import { useTestTimer } from '../model/useTestTimer'

import { AnswerOptionRow } from './AnswerOptionRow'
import { QuestionNav } from './QuestionNav'
import { TestExpiredDialog } from './TestExpiredDialog'
import { TestSubmitDialog } from './TestSubmitDialog'

import './TestRun.scss'

import { formatRemainingTime } from '@/features/profile-test-run/lib/formatRemainingTime'
import { usePreventTabClose } from '@/features/profile-test-run/lib/usePreventTabClose'
import type { TestId } from '@/shared/types/ids'

type TestRunProps = {
  testId: TestId
}

export function TestRun({ testId }: TestRunProps) {
  const navigate = useNavigate()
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
    isSubmitted,
    isSubmitting,
    submitError,
    selectAnswer,
    goToQuestion,
    goNext,
    submit,
  } = useTestRun(testId)

  const { remainingSeconds, isExpired } = useTestTimer(test?.expiresAt ?? null)
  const [isSubmitDialogOpen, setIsSubmitDialogOpen] = useState(false)

  const isTestInProgress = !isLoading && !error && totalCount > 0 && !isSubmitted && !isExpired

  usePreventTabClose(isTestInProgress)

  useEffect(() => {
    if (isSubmitted) {
      void navigate('/profile/tasks')
    }
  }, [isSubmitted, navigate])

  const handleGoToTasksAfterExpiration = () => {
    void navigate('/profile/tasks')
  }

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

  if (isExpired && !isSubmitted && !isSubmitting) {
    return <TestExpiredDialog onGoToTasks={handleGoToTasksAfterExpiration} />
  }

  if (totalCount === 0 || !currentTask) {
    return (
      <Box>
        <Text style="negative">В этом тесте пока нет вопросов.</Text>
      </Box>
    )
  }

  const selectedOptionIds = answers[currentTask.id] ?? []
  const isMultiple = currentTask.testTask.isMultiple

  const handleNext = () => {
    if (isLastQuestion) {
      setIsSubmitDialogOpen(true)
      return
    }

    goNext()
  }

  const handleConfirmSubmit = () => {
    void submit()
  }

  const handleCancelSubmit = () => {
    setIsSubmitDialogOpen(false)
  }

  return (
    <Flex direction="column" gap={24} width="100%" className="test-run">
      <Flex align="center" justify="space-between" wrap="wrap" gap={12} width="100%">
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

      <Flex align="start" wrap="wrap" gap={20} width="100%">
        <Flex grow={0} shrink={0}>
          <QuestionNav
            tasks={tasks}
            currentIndex={currentIndex}
            answers={answers}
            onSelect={goToQuestion}
          />
        </Flex>

        <Flex direction="column" gap={8} grow={1} className="test-run__card">
          <Text typography="title-3-semibold">{currentTask.testTask.title}</Text>

          {isMultiple ? (
            <Text typography="label-2-regular" style="secondary">
              Можно выбрать несколько вариантов ответа
            </Text>
          ) : null}

          <Flex direction="column" gap={12} className="test-run__options">
            {currentTask.testTask.answerOptions.map((option) => (
              <AnswerOptionRow
                key={option.id}
                option={option}
                isMultiple={isMultiple}
                groupName={`question-${String(currentTask.id)}`}
                isSelected={selectedOptionIds.includes(option.id)}
                onSelect={() => {
                  selectAnswer(currentTask.id, option.id, isMultiple)
                }}
              />
            ))}
          </Flex>
        </Flex>
      </Flex>

      <Flex justify="end" width="100%">
        <Button mode="primary" style="accent" size="medium" onClick={handleNext}>
          {isLastQuestion ? 'Отправить' : 'Далее'}
        </Button>
      </Flex>

      <TestSubmitDialog
        isOpen={isSubmitDialogOpen && !isSubmitted}
        isSubmitting={isSubmitting}
        error={submitError}
        onConfirm={handleConfirmSubmit}
        onCancel={handleCancelSubmit}
      />
    </Flex>
  )
}
