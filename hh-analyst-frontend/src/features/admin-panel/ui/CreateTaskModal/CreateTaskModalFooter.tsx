import { ActionBar, Button, Flex, useBreakpoint } from '@hh.ru/magritte-ui'

type CreateTaskModalFooterProps = {
  onSaveDraft: () => void
  onSubmit: () => void
  isSaving?: boolean
  isPublishing?: boolean
}

export function CreateTaskModalFooter({
  onSaveDraft,
  onSubmit,
  isSaving = false,
  isPublishing = false,
}: CreateTaskModalFooterProps) {
  const { isMobile } = useBreakpoint()
  const isSubmitting = isSaving || isPublishing

  return (
    <Flex width="100%" direction="column" gap={15}>
      <ActionBar
        type="horizontal"
        padding={isMobile ? 12 : 24}
        vertPadding={35}
        showDivider={false}
        secondaryActions={
          <Button
            mode="secondary"
            style="neutral"
            aria-label="Сохранить как черновик"
            disabled={isSubmitting}
            loading={isSaving}
            onClick={onSaveDraft}
          >
            Сохранить как черновик
          </Button>
        }
        primaryActions={
          <Button
            mode="primary"
            style="accent"
            aria-label="Создать задание"
            disabled={isSubmitting}
            loading={isPublishing}
            onClick={onSubmit}
          >
            Создать задание
          </Button>
        }
      />
    </Flex>
  )
}
