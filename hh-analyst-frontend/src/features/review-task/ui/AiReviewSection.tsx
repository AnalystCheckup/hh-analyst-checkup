import { Button, Flex } from '@hh.ru/magritte-ui'
import { AstrostarFilledSize24 } from '@hh.ru/magritte-ui/icon'

import { type OpenTaskAiReviewState } from '../types'

type ActionProps = {
  state: OpenTaskAiReviewState
  disabled: boolean
  onRequest: () => void
}

export function AiReviewAction({ state, disabled, onRequest }: ActionProps) {
  const isRequesting = state.status === 'requesting'
  const hasReview = state.status === 'received'

  return (
    <Flex className="ai__container">
      <Button
        mode="primary"
        style="special"
        size="small"
        disabled={disabled || isRequesting}
        loading={isRequesting}
        onClick={onRequest}
      >
        {hasReview ? 'Повторить AI-ревью' : 'Запросить AI-ревью'}
      </Button>

      <AstrostarFilledSize24 className="ai__icon" initialColor="tertiary" />
    </Flex>
  )
}
