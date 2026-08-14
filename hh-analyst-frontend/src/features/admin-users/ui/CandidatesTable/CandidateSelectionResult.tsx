import { type RefObject, useRef, useState } from 'react'
import { ActionList, Button, Flex, Tag, Text } from '@hh.ru/magritte-ui'
import { ChevronDownOutlinedSize16 } from '@hh.ru/magritte-ui/icon'

import { setSelectionResult } from '../../api/admins'
import { selectionResultView } from '../../lib/candidates'
import {
  canManuallyChangeSelectionResult,
  manuallyAssignableSelectionResultOptions,
  type SelectionResult,
} from '../../types'

type CandidateSelectionResultProps = {
  userId: CandidateId
  selectionResult: SelectionResult
  onChange: (selectionResult: SelectionResult) => void
}

import './CandidateSelectionResult.scss'

import { getErrorMessage } from '@/shared/lib/errors'
import type { CandidateId } from '@/shared/types/ids'

export function CandidateSelectionResult({
  userId,
  selectionResult,
  onChange,
}: CandidateSelectionResultProps) {
  const [visible, setVisible] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const activatorElementRef = useRef<HTMLElement>(null)

  const setActivatorRef = (element: HTMLButtonElement | null): void => {
    activatorElementRef.current = element
  }

  const activatorRef = activatorElementRef as unknown as RefObject<HTMLElement>

  const status = selectionResultView[selectionResult]

  const close = () => {
    setVisible(false)
  }

  const handleChange = async (nextSelectionResult: SelectionResult): Promise<void> => {
    if (nextSelectionResult === selectionResult) {
      close()
      return
    }

    setIsSubmitting(true)
    setError(null)

    try {
      await setSelectionResult(userId, nextSelectionResult)
      onChange(nextSelectionResult)
      close()
    } catch (requestError) {
      setError(getErrorMessage(requestError, 'Не удалось изменить статус кандидата.'))
    } finally {
      setIsSubmitting(false)
    }
  }

  if (!canManuallyChangeSelectionResult(selectionResult)) {
    return (
      <Tag style={status.style} size="medium">
        {status.text}
      </Tag>
    )
  }

  return (
    <Flex direction="column" gap={4}>
      <Button
        ref={setActivatorRef}
        mode="primary"
        style={status.style}
        size="medium"
        icon={<ChevronDownOutlinedSize16 initialColor="primary" />}
        disabled={isSubmitting}
        onClick={() => {
          setVisible((currentVisible) => !currentVisible)
        }}
        aria-label="Изменить статус кандидата"
        className="candidate-selection-result"
      >
        <Tag style={status.style} size="medium">
          {status.text}
        </Tag>
      </Button>

      <ActionList
        visible={visible}
        onClose={close}
        dropProps={{
          placement: 'bottom-left',
          activatorRef,
          padding: 12,
        }}
      >
        <ul role="menu" aria-orientation="vertical" className="candidate-selection-result__list">
          {manuallyAssignableSelectionResultOptions.map((option) => {
            const optionView = selectionResultView[option]

            return (
              <li key={option} role="menuitem" className="candidate-selection-result__item">
                <Button
                  stretched
                  size="medium"
                  style="neutral"
                  mode={option === selectionResult ? 'primary' : 'tertiary'}
                  onClick={() => void handleChange(option)}
                  disabled={isSubmitting}
                >
                  {optionView.text}
                </Button>
              </li>
            )
          })}
        </ul>
      </ActionList>
      {error ? (
        <Text typography="label-2-regular" style="negative" role="alert">
          {error}
        </Text>
      ) : null}
    </Flex>
  )
}
