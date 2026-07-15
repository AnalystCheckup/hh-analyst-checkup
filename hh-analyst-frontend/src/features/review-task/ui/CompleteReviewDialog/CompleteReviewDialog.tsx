import { BottomSheet, Flex, Modal, Text, useBreakpoint } from '@hh.ru/magritte-ui'

import { CompleteReviewFooter } from './CompleteReviewFooter'

type Props = {
  isOpen: boolean
  isSubmitting: boolean
  error: string | null
  onClose: () => void
  onConfirm: () => Promise<boolean>
}

export function CompleteReviewDialog({ isOpen, isSubmitting, error, onClose, onConfirm }: Props) {
  const { isMobile } = useBreakpoint()

  const handleClose = () => {
    if (!isSubmitting) {
      onClose()
    }
  }

  const handleConfirm = () => {
    void onConfirm().then((isCompleted) => {
      if (isCompleted) {
        onClose()
      }
    })
  }

  const content = (
    <Flex direction="column" gap={12}>
      <Text>
        После завершения оценки и комментарии нельзя будет изменить. Итог кандидата рассчитается
        автоматически.
      </Text>
      {error ? <Text style="negative">{error}</Text> : null}
    </Flex>
  )
  const footer = (
    <CompleteReviewFooter
      isSubmitting={isSubmitting}
      onCancel={handleClose}
      onConfirm={handleConfirm}
    />
  )

  if (isMobile) {
    return (
      <BottomSheet
        visible={isOpen}
        onClose={handleClose}
        header={
          <Flex px={16} pt={20} pb={8}>
            <Text typography="title-4-semibold">Завершить ревью?</Text>
          </Flex>
        }
        footer={footer}
      >
        <Flex pb={120}>{content}</Flex>
      </BottomSheet>
    )
  }

  return (
    <Modal
      visible={isOpen}
      size="small"
      title="Завершить ревью?"
      onClose={handleClose}
      footer={footer}
    >
      {content}
    </Modal>
  )
}
