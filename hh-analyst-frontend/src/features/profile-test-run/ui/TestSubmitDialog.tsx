import { BottomSheet, Button, Flex, Modal, Text, useBreakpoint } from '@hh.ru/magritte-ui'

import Logo from '@shared/assets/hh-logo-red.svg'

import './TestSubmitDialog.scss'

type TestSubmitDialogProps = {
  isOpen: boolean
  onConfirm: () => void
  onCancel: () => void
}

export function TestSubmitDialog({ isOpen, onConfirm, onCancel }: TestSubmitDialogProps) {
  const { isMobile } = useBreakpoint()

  const body = (
    <Flex direction="column" align="center" gap={16} className="test-submit-dialog">
      <img src={Logo} alt="logo-hh" className="test-submit-dialog__logo" />

      <Text typography="title-3-semibold">Отправить тест?</Text>
      <Text style="secondary">
        После отправки редактировать ответы будет нельзя, а вернуться к вопросам не получится
      </Text>

      <Flex direction="column" gap={12} width="100%">
        <Button mode="primary" style="negative" size="large" stretched onClick={onConfirm}>
          Отправить
        </Button>
        <Button mode="primary" size="large" stretched onClick={onCancel}>
          Отмена
        </Button>
      </Flex>
    </Flex>
  )

  if (isMobile) {
    return (
      <BottomSheet visible={isOpen} onClose={onCancel}>
        <Flex pt={20} pb={40}>
          {body}
        </Flex>
      </BottomSheet>
    )
  }

  return (
    <Modal visible={isOpen} size="small" onClose={onCancel}>
      {body}
    </Modal>
  )
}
