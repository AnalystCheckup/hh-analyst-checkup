import { BottomSheet, Button, Flex, Modal, Text, useBreakpoint } from '@hh.ru/magritte-ui'

import Logo from '@shared/assets/hh-logo-red.svg'

import './TestExpiredDialog.scss'

type TestExpiredDialogProps = {
  onGoToTasks: () => void
}

export function TestExpiredDialog({ onGoToTasks }: TestExpiredDialogProps) {
  const { isMobile } = useBreakpoint()

  const body = (
    <Flex direction="column" align="center" gap={16} className="test-expired-dialog">
      <img src={Logo} alt="logo-hh" className="test-expired-dialog__logo" />

      <Text typography="title-3-semibold">Время истекло</Text>
      <Text style="secondary">Тест завершён по времени. Редактировать ответы больше нельзя.</Text>

      <Flex direction="column" gap={12} width="100%">
        <Button mode="primary" style="accent" size="large" stretched onClick={onGoToTasks}>
          К заданиям
        </Button>
      </Flex>
    </Flex>
  )

  if (isMobile) {
    return (
      <BottomSheet visible onClose={onGoToTasks}>
        <Flex pt={20} pb={40}>
          {body}
        </Flex>
      </BottomSheet>
    )
  }

  return (
    <Modal visible onClose={onGoToTasks}>
      {body}
    </Modal>
  )
}
