import { BottomSheet, Button, Flex, Modal, Text, useBreakpoint } from '@hh.ru/magritte-ui'

import Logo from '@shared/assets/hh-logo-red.svg'

import './TestSubmitDialog.scss'

type TestSubmitDialogProps = {
  isOpen: boolean
  isSubmitting: boolean
  error: string | null
  onConfirm: () => void
  onCancel: () => void
}

export function TestSubmitDialog({
  isOpen,
  isSubmitting,
  error,
  onConfirm,
  onCancel,
}: TestSubmitDialogProps) {
  const { isMobile } = useBreakpoint()

  const handleClose = () => {
    if (!isSubmitting) {
      onCancel()
    }
  }

  const body = (
    <Flex direction="column" align="center" gap={16} className="test-submit-dialog">
      <img src={Logo} alt="logo-hh" className="test-submit-dialog__logo" />

      <Text typography="title-3-semibold">Отправить тест?</Text>
      <Text style="secondary">После отправки изменение ответов будет недоступно</Text>

      {error ? <Text style="negative">{error}</Text> : null}

      <Flex direction="column" gap={12} width="100%">
        <Button
          mode="primary"
          style="negative"
          size="large"
          stretched
          loading={isSubmitting}
          disabled={isSubmitting}
          onClick={onConfirm}
        >
          Отправить
        </Button>
        <Button mode="primary" size="large" stretched disabled={isSubmitting} onClick={handleClose}>
          Отмена
        </Button>
      </Flex>
    </Flex>
  )

  if (isMobile) {
    return (
      <BottomSheet visible={isOpen} onClose={handleClose}>
        <Flex pt={20} pb={40}>
          {body}
        </Flex>
      </BottomSheet>
    )
  }

  return (
    <Modal visible={isOpen} size="small" onClose={handleClose}>
      {body}
    </Modal>
  )
}
