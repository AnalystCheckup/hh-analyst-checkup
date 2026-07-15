import { ActionBar, Button, Flex, useBreakpoint } from '@hh.ru/magritte-ui'

type Props = {
  isSubmitting: boolean
  onCancel: () => void
  onConfirm: () => void
}

export function CompleteReviewFooter({ isSubmitting, onCancel, onConfirm }: Props) {
  const { isMobile } = useBreakpoint()

  return (
    <Flex width="100%" direction="column">
      <ActionBar
        type="horizontal"
        padding={isMobile ? 12 : 24}
        vertPadding={24}
        showDivider={false}
        secondaryActions={
          <Button mode="secondary" disabled={isSubmitting} onClick={onCancel}>
            Отмена
          </Button>
        }
        primaryActions={
          <Button mode="primary" style="accent" loading={isSubmitting} onClick={onConfirm}>
            Завершить
          </Button>
        }
      />
    </Flex>
  )
}
