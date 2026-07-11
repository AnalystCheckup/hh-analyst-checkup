import { ActionBar, Button, Flex, useBreakpoint } from '@hh.ru/magritte-ui'

type CreateCandidateFooterProps = {
  isSubmitting: boolean
  onClose: () => void
  onSubmit: () => void
}

export function CreateCandidateFooter({
  isSubmitting,
  onClose,
  onSubmit,
}: CreateCandidateFooterProps) {
  const { isMobile } = useBreakpoint()

  return (
    <Flex width="100%" direction="column" gap={15}>
      <ActionBar
        type="horizontal"
        padding={isMobile ? 12 : 24}
        vertPadding={35}
        showDivider={false}
        secondaryActions={
          <Button mode="secondary" onClick={onClose} disabled={isSubmitting} aria-label="Отмена">
            Отмена
          </Button>
        }
        primaryActions={
          <Button
            mode="primary"
            style="accent"
            onClick={onSubmit}
            loading={isSubmitting}
            aria-label="Отправить"
          >
            Отправить
          </Button>
        }
      />
    </Flex>
  )
}
