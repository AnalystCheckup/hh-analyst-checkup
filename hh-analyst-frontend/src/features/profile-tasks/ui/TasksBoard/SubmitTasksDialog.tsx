import { BottomSheet, Button, Flex, Modal, Text, useBreakpoint } from '@hh.ru/magritte-ui'

import Logo from '@shared/assets/hh-logo-red.svg'

import type { SubmitTasksDialogStage } from '../../types'

import './SubmitTasksDialog.scss'

type SubmitTasksDialogProps = {
  stage: SubmitTasksDialogStage | null
  completedCount: number
  totalCount: number
  isSubmitting: boolean
  error: string | null
  onConfirm: () => void
  onCancel: () => void
  onGoToProfile: () => void
}

export function SubmitTasksDialog({
  stage,
  completedCount,
  totalCount,
  isSubmitting,
  error,
  onConfirm,
  onCancel,
  onGoToProfile,
}: SubmitTasksDialogProps) {
  const { isMobile } = useBreakpoint()
  const isOpen = stage !== null

  const handleClose = () => {
    if (!isSubmitting) {
      onCancel()
    }
  }

  let content = null

  if (stage === 'success') {
    content = (
      <>
        <Text typography="title-3-semibold">Готово! Ответы отправлены</Text>
        <Button mode="primary" size="large" stretched onClick={onGoToProfile}>
          В личный кабинет
        </Button>
      </>
    )
  } else if (stage === 'incomplete') {
    content = (
      <>
        <Text typography="title-3-semibold">Выполнены не все задания!</Text>
        <Text style="secondary">
          Добавлено {completedCount} из {totalCount}. После отправки открытых заданий вернуться к
          ним будет нельзя
        </Text>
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
            Все равно отправить
          </Button>
          <Button
            mode="primary"
            size="large"
            stretched
            disabled={isSubmitting}
            onClick={handleClose}
          >
            Вернуться к заданиям
          </Button>
        </Flex>
      </>
    )
  } else if (stage === 'confirm') {
    content = (
      <>
        <Text typography="title-3-semibold">Отправить ответы?</Text>
        <Text style="secondary">После отправки изменить их будет нельзя</Text>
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
          <Button
            mode="primary"
            size="large"
            stretched
            disabled={isSubmitting}
            onClick={handleClose}
          >
            Отмена
          </Button>
        </Flex>
      </>
    )
  }

  const body = (
    <Flex direction="column" align="center" gap={16} className="submit-tasks-dialog">
      <img src={Logo} alt="logo-hh" className="submit-tasks-dialog__logo" />
      {content}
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
