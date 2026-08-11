import type { ChangeEvent } from 'react'
import { Button, Card, Flex, NumberInput, Tag, Text, TextArea } from '@hh.ru/magritte-ui'

import type { Answer } from '../types'
import type { OpenTaskAiReviewState } from '../types'

import { AiReviewPanel } from './AiReviewPanel'
import { AiReviewAction } from './AiReviewSection'
import { CodingAnswerView } from './CodingAnswerView'
import { InlineEmpty } from './InlineEmpty'
import { ReviewAuthor } from './ReviewAuthor'
import { ReviewSection } from './ReviewSection'
import { TextAnswerView } from './TextAnswerView'

import { FileItem } from '@/shared/ui/FileItem'
import { Markdown } from '@/shared/ui/Markdown'

type Props = {
  answer: Answer
  score: string
  comment: string
  formError: string | null
  saveError: string | null
  isSaving: boolean
  isSaved: boolean
  readOnly: boolean
  aiReviewState: OpenTaskAiReviewState
  onScoreChange: (score: string) => void
  onCommentChange: (comment: string) => void
  onSave: () => void
  onRequestAiReview: () => void
}

export function ReviewEditor(props: Props) {
  const { answer } = props
  const files = Array.isArray(answer.files) ? answer.files : []
  const taskFiles = Array.isArray(answer.taskFiles) ? answer.taskFiles : []
  const conditionText = answer.conditionText.trim()
  const taskTitle = answer.taskTitle.trim() || 'Задание без названия'

  return (
    <Flex className="review-editor">
      <Card
        Element="div"
        padding={20}
        borderRadius={16}
        borderWidth="default"
        borderStyle="phantom"
        style="primary"
        stretched
      >
        <Flex direction="column" gap={24}>
          <Flex direction="column" gap={6}>
            <Flex align="center" gap={8} wrap="wrap">
              <Text typography="title-4-semibold">{taskTitle}</Text>
              <Tag size="medium" style="neutral">
                {answer.withCoding ? 'С кодом' : 'Без кода'}
              </Tag>
            </Flex>
          </Flex>

          <ReviewSection title="Условие">
            <Flex direction="column" gap={14}>
              {conditionText ? (
                <div className="review-editor__condition" aria-label="Текст условия задания">
                  <Markdown>{answer.conditionText}</Markdown>
                </div>
              ) : taskFiles.length === 0 ? (
                <InlineEmpty text="Условие задания не указано" />
              ) : null}

              {taskFiles.length > 0 ? (
                <Flex direction="column" gap={8} className="review-editor__task-files">
                  {taskFiles.map((taskFile) => (
                    <FileItem
                      key={taskFile.id}
                      file={{
                        name: taskFile.originalName,
                        url: taskFile.url,
                      }}
                    />
                  ))}
                </Flex>
              ) : null}
            </Flex>
          </ReviewSection>

          <ReviewSection title="Файлы ответа">
            {answer.withCoding ? (
              <CodingAnswerView files={files} />
            ) : (
              <TextAnswerView files={files} />
            )}
          </ReviewSection>

          <ReviewSection title="Схема оценивания">
            {answer.markingScheme.trim() ? (
              <Markdown className="review-editor__content">{answer.markingScheme}</Markdown>
            ) : (
              <InlineEmpty text="Схема оценивания не указана" />
            )}
          </ReviewSection>

          <Card
            Element="div"
            padding={20}
            borderRadius={16}
            style="secondary"
            aria-label="Ревью ответа"
          >
            <Flex direction="column" gap={14} className="review-editor__edit">
              <Flex
                align="center"
                justify="space-between"
                gap={12}
                wrap="wrap"
                width={'100%'}
                className="review-editor__edit-header"
              >
                <Text typography="subtitle-1-semibold">
                  {answer.review ? 'Ревью' : 'Оставить ревью'}
                </Text>
                <AiReviewAction
                  state={props.aiReviewState}
                  disabled={props.readOnly}
                  onRequest={props.onRequestAiReview}
                />
              </Flex>
              <AiReviewPanel
                state={props.aiReviewState}
                disabled={props.readOnly}
                showSuggestedScore={answer.review !== null}
              />
              {props.aiReviewState.status === 'received' && (
                <Text style="secondary" typography="paragraph-3-regular">
                  Ревью сгенерировано ИИ и может содержать неточности. Принимайте финальное решение
                  самостоятельно.
                </Text>
              )}
              {answer.review ? (
                <ReviewAuthor review={answer.review} disabled={props.readOnly} />
              ) : null}
              <Flex direction="column" gap={6} className="review-editor__score">
                <NumberInput
                  type="number"
                  min={0}
                  placeholder={`Оценка из ${answer.maxScore.toString()}`}
                  elevatePlaceholder
                  max={answer.maxScore}
                  size="large"
                  value={props.score}
                  invalid={props.score !== '' && props.formError !== null}
                  errorMessage={props.score !== '' ? (props.formError ?? undefined) : undefined}
                  disabled={props.readOnly}
                  onChange={props.onScoreChange}
                />
              </Flex>
              <TextArea
                elevatePlaceholder
                placeholder="Комментарий к ответу"
                rows={5}
                disabled={props.readOnly}
                value={props.comment}
                onChange={(event: ChangeEvent<HTMLTextAreaElement>) => {
                  props.onCommentChange(event.target.value)
                }}
              />
              {props.saveError ? <Text color="negative">{props.saveError}</Text> : null}
              <Flex justify="flex-end">
                {props.readOnly ? (
                  <Tag size="medium" style="neutral">
                    Редактирование закрыто
                  </Tag>
                ) : (
                  <Button
                    mode="primary"
                    style="accent"
                    disabled={props.formError !== null || props.isSaving}
                    loading={props.isSaving}
                    onClick={props.onSave}
                  >
                    {answer.review ? 'Сохранить изменения' : 'Сохранить ревью'}
                  </Button>
                )}
              </Flex>
            </Flex>
          </Card>
        </Flex>
      </Card>
    </Flex>
  )
}
