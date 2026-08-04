import { ActionBar, Button, useBreakpoint } from '@hh.ru/magritte-ui'

type RegisterNameConfirmDialogFooterProps = {
  isSubmitting: boolean
  onConfirm: () => void
  onCancel: () => void
}

export function RegisterNameConfirmDialogFooter({
  isSubmitting,
  onConfirm,
  onCancel,
}: RegisterNameConfirmDialogFooterProps) {
  const isMobile = useBreakpoint().isMobile

  return (
    <ActionBar
      type="horizontal"
      padding={isMobile ? 12 : 24}
      vertPadding={35}
      showDivider={false}
      primaryActions={
        <Button
          mode="primary"
          style="accent"
          disabled={isSubmitting}
          loading={isSubmitting}
          onClick={onConfirm}
        >
          Подтвердить
        </Button>
      }
      secondaryActions={
        <Button mode="secondary" style="neutral" disabled={isSubmitting} onClick={onCancel}>
          Отмена
        </Button>
      }
    />
  )
}
