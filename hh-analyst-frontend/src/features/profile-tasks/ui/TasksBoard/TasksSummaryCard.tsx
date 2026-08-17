import { Box, Flex, ProgressBar, Text } from '@hh.ru/magritte-ui'

import './TasksSummaryCard.scss'

function formatDeadline(dateString: string): string {
  const date = new Date(dateString)

  const datePart = new Intl.DateTimeFormat('ru-RU', {
    timeZone: 'Europe/Moscow',
    day: 'numeric',
    month: 'long',
  }).format(date)

  const timePart = new Intl.DateTimeFormat('ru-RU', {
    timeZone: 'Europe/Moscow',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).format(date)

  return `${datePart}, ${timePart} по МСК`
}

type TasksSummaryCardProps = {
  deadline: string | null
  completedCount: number
  totalCount: number
}

export function TasksSummaryCard({ deadline, completedCount, totalCount }: TasksSummaryCardProps) {
  const isAllCompleted = totalCount > 0 && completedCount >= totalCount

  return (
    <Flex direction="column" gap={20} className="tasks-summary-card">
      <Flex direction="column" gap={8}>
        <Text typography="label-1-regular" style="secondary">
          {'Отбор в школу аналитиков 2026'}
        </Text>
        <Text typography="title-3-semibold">Мои задания</Text>
      </Flex>

      <Flex
        direction={{ xs: 'column', m: 'row' }}
        align={{ xs: 'start', m: 'center' }}
        justify="space-between"
        gap={16}
      >
        <Flex direction={{ xs: 'column', m: 'row' }} align={{ xs: 'start', m: 'center' }} gap={8}>
          <Box width={160}>
            <ProgressBar
              progress={completedCount}
              max={totalCount}
              style={isAllCompleted ? 'positive' : 'negative'}
              aria-label="Прогресс выполнения заданий"
            />
          </Box>
          <Text typography="label-1-regular" noWrap>
            {completedCount} из {totalCount} добавлено
          </Text>
        </Flex>

        <Flex direction={{ xs: 'column', m: 'row' }} align={{ xs: 'start', m: 'center' }} gap={8}>
          <Text typography="label-1-regular" style="secondary">
            Выполнить до
          </Text>
          <Text typography="label-1-regular">
            {deadline ? formatDeadline(deadline) : 'не определён'}
          </Text>
        </Flex>
      </Flex>
    </Flex>
  )
}
