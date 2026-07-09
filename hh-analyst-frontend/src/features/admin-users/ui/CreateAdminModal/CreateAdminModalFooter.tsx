import { ActionBar, Button, Flex, useBreakpoint } from '@hh.ru/magritte-ui'

type CreateAdminFooterProps = {
  isSubmitting: boolean
  onSubmit: () => void
  onClose: () => void
}

export function CreateAdminFooter({ isSubmitting, onSubmit, onClose }: CreateAdminFooterProps) {
  const { isMobile } = useBreakpoint()

  return (
    <Flex width="100%" direction="column" gap={15}>
      <ActionBar
        type="horizontal"
        padding={isMobile ? 12 : 24}
        vertPadding={35}
        showDivider={false}
        primaryActions={
          <Button
            mode="primary"
            style="accent"
            onClick={onSubmit}
            loading={isSubmitting}
            aria-label="Добавить администратора"
          >
            Добавить администратора
          </Button>
        }
        secondaryActions={
          <Button mode="secondary" onClick={onClose} aria-label="Отмена">
            Отмена
          </Button>
        }
      />
    </Flex>
  )
}
