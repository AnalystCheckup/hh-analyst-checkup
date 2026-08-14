import { type RefObject, useRef, useState } from 'react'
import { ActionList, Button, Tag } from '@hh.ru/magritte-ui'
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

import type { CandidateId } from '@/shared/types/ids'

export function CandidateSelectionResult({
  userId,
  selectionResult,
  onChange,
}: CandidateSelectionResultProps) {
  const [visible, setVisible] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)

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

    try {
      await setSelectionResult(userId, nextSelectionResult)
      onChange(nextSelectionResult)
      close()
    } catch (e: unknown) {
      if (e instanceof Error) {
        console.error(e)
      }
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
    <span className="candidate-selection-result-wrapper">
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
    </span>
  )
}
