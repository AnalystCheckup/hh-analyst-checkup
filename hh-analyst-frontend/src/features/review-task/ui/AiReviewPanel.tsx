import { Card, Flex, Loader, Tag, Text } from '@hh.ru/magritte-ui'
import { AstrostarFilledSize24 } from '@hh.ru/magritte-ui/icon'

import { ASSESSMENT_LABEL, FLAG_LABEL, getAssessmentStyle } from '../model/constants'
import type { OpenTaskAiReviewState } from '../types'

type AiReviewPanelProps = {
  state: OpenTaskAiReviewState
  disabled: boolean
  showSuggestedScore: boolean
}

export function AiReviewPanel({ state, showSuggestedScore }: AiReviewPanelProps) {
  if (state.status === 'empty') {
    return null
  }

  if (state.status === 'checking' || state.status === 'requesting') {
    return (
      <Card
        Element="div"
        padding={20}
        borderRadius={16}
        borderWidth="default"
        borderStyle="phantom"
        style="primary"
      >
        <Flex align="center" gap={12}>
          <Loader size={24} />

          <Flex direction="column" gap={4}>
            <Text typography="subtitle-3-semibold">
              {state.status === 'checking' ? 'Проверяем наличие AI-ревью' : 'AI анализирует ответ'}
            </Text>

            <Text typography="label-2-regular" style="secondary">
              Обычно занимает несколько секунд.
            </Text>
          </Flex>
        </Flex>
      </Card>
    )
  }

  if (
    state.status === 'error' ||
    state.status === 'unavailable' ||
    state.status === 'not-possible'
  ) {
    return (
      <Card
        Element="div"
        padding={20}
        borderRadius={16}
        borderWidth="default"
        borderStyle="phantom"
        style="primary"
      >
        <Flex direction="column" gap={8}>
          <Text typography="subtitle-3-semibold">
            {state.status === 'not-possible'
              ? 'Ответ нужно проверить вручную'
              : state.status === 'unavailable'
                ? 'AI-сервис временно недоступен'
                : 'Не удалось получить AI-ревью'}
          </Text>

          <Text color={state.status === 'unavailable' ? 'secondary' : 'negative'}>
            {state.message}
          </Text>
        </Flex>
      </Card>
    )
  }

  const review = state.review

  return (
    <Flex direction="column" gap={24} className="ai__review-panel" p={5}>
      <Card
        Element="div"
        padding={20}
        borderRadius={16}
        borderWidth="default"
        borderStyle="phantom"
        style="primary"
      >
        <Flex direction="column" gap={16}>
          <Flex justify="space-between" align="center" wrap="wrap" gap={12}>
            <Flex align="center" gap={8}>
              <AstrostarFilledSize24 className="ai__review-title-icon" initialColor="tertiary" />

              <Flex direction="column" gap={2}>
                <Text typography="subtitle-2-semibold">AI-ревью ответа</Text>

                <Text typography="label-2-regular" style="secondary">
                  Предварительная оценка
                </Text>
              </Flex>
            </Flex>

            {showSuggestedScore && review.suggestedScore !== null ? (
              <Flex
                className="ai__review-score"
                direction="column"
                align="center"
                gap={2}
                justify={'center'}
              >
                <Text typography="label-2-regular" style="secondary">
                  Оценка AI
                </Text>

                <Text typography="subtitle-2-semibold">
                  {review.suggestedScore} из {review.maxScore ?? 'макс.'}
                </Text>
              </Flex>
            ) : null}
          </Flex>

          <Text typography="paragraph-2-regular">{review.summary}</Text>

          {review.flags.length > 0 ? (
            <Flex direction="column" gap={8}>
              <Text typography="label-2-regular" style="secondary">
                Обнаруженные проблемы
              </Text>

              <Flex gap={8} wrap="wrap">
                {review.flags.map((flag) => (
                  <Tag key={flag} size="medium" style="warning">
                    {FLAG_LABEL[flag]}
                  </Tag>
                ))}
              </Flex>
            </Flex>
          ) : null}

          {review.truncatedFiles.length > 0 ? (
            <Card
              Element="div"
              padding={16}
              borderRadius={12}
              borderWidth="default"
              borderStyle="phantom"
              style="secondary"
            >
              <Flex direction="column" gap={6}>
                <Text typography="subtitle-4-semibold">
                  Некоторые файлы обработаны не полностью
                </Text>

                <Text typography="label-2-regular" style="secondary">
                  {review.truncatedFiles.join(', ')}
                </Text>
              </Flex>
            </Card>
          ) : null}
        </Flex>
      </Card>

      {review.criteria.length > 0 ? (
        <Card
          Element="div"
          padding={20}
          borderRadius={16}
          borderWidth="default"
          borderStyle="phantom"
          style="primary"
        >
          <Flex direction="column">
            <Text typography="subtitle-2-semibold">Проверка по критериям</Text>

            {review.criteria.map((criterion, index) => (
              <Flex
                key={`${criterion.name}-${index.toString()}`}
                className={
                  index === 0
                    ? 'ai__review-criterion'
                    : 'ai__review-criterion ai__review-criterion--divided'
                }
                direction="column"
                gap={12}
              >
                <Flex justify="space-between" align="center" wrap="wrap" gap={12}>
                  <Text typography="subtitle-3-semibold">
                    {criterion.name.charAt(0).toUpperCase() + criterion.name.slice(1)}
                  </Text>

                  <Tag size="medium" style={getAssessmentStyle(criterion.assessment)}>
                    {ASSESSMENT_LABEL[criterion.assessment]}
                  </Tag>
                </Flex>

                <Text typography="paragraph-2-regular" style="secondary">
                  {criterion.comment}
                </Text>

                {criterion.evidence ? (
                  <Card
                    Element="div"
                    padding={16}
                    borderRadius={12}
                    borderWidth="default"
                    borderStyle="phantom"
                    style="secondary"
                  >
                    <Flex direction="column" gap={8}>
                      <Text typography="label-2-regular" style="secondary">
                        Основание
                      </Text>

                      <Text typography="paragraph-3-regular">{criterion.evidence}</Text>
                    </Flex>
                  </Card>
                ) : null}
              </Flex>
            ))}
          </Flex>
        </Card>
      ) : null}
    </Flex>
  )
}
