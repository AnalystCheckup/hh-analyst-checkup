import {
  ActionBar,
  BottomSheet,
  Button,
  Flex,
  Modal,
  Text,
  useBreakpoint,
} from '@hh.ru/magritte-ui'

type DisableUserDialogProps = {
  isOpen: boolean
  isSubmitting?: boolean
  error?: string | null
  userName: string
  userEmail?: string
  onClose: () => void
  onConfirm: () => void
}

export function DisableUserDialog({
  isOpen,
  isSubmitting = false,
  error = null,
  userName,
  userEmail,
  onClose,
  onConfirm,
}: DisableUserDialogProps) {
  const { isMobile } = useBreakpoint()

  const handleClose = () => {
    if (!isSubmitting) {
      onClose()
    }
  }

  const content = (
    <Flex direction="column" gap={12}>
      <Text>
        Пользователь <b>{userName}</b> потеряет доступ к сервису. Данные, ответы и результаты
        проверки сохранятся.
      </Text>
      {userEmail ? (
        <Text typography="label-2-regular" style="secondary">
          {userEmail}
        </Text>
      ) : null}
      {error ? <Text style="negative">{error}</Text> : null}
    </Flex>
  )

  const footer = (
    <Flex width="100%" direction="column">
      <ActionBar
        type="horizontal"
        padding={isMobile ? 12 : 24}
        vertPadding={24}
        showDivider={false}
        secondaryActions={
          <Button mode="secondary" disabled={isSubmitting} onClick={handleClose}>
            Отмена
          </Button>
        }
        primaryActions={
          <Button mode="primary" style="negative" loading={isSubmitting} onClick={onConfirm}>
            Отключить
          </Button>
        }
      />
    </Flex>
  )

  if (isMobile) {
    return (
      <BottomSheet
        visible={isOpen}
        onClose={handleClose}
        header={
          <Flex px={16} pt={20} pb={8}>
            <Text typography="title-4-semibold">Отключить пользователя?</Text>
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
      title="Отключить пользователя?"
      onClose={handleClose}
      footer={footer}
    >
      {content}
    </Modal>
  )
}
