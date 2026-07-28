import type { ReactNode } from 'react'
import { BottomSheet, Flex, Modal, Text, useBreakpoint } from '@hh.ru/magritte-ui'
import { CrossOutlinedSize24 } from '@hh.ru/magritte-ui/icon'

type CreateTaskModalLayoutProps = {
  isOpen: boolean
  onClose: () => void
  footer?: ReactNode
  children: ReactNode
}

export function CreateTaskModalLayout({
  isOpen,
  onClose,
  footer,
  children,
}: CreateTaskModalLayoutProps) {
  const isMobile = useBreakpoint().isMobile

  if (isMobile) {
    return (
      <BottomSheet
        visible={isOpen}
        showOverlay
        onClose={onClose}
        showDivider={false}
        footer={footer}
        header={
          <Flex justify="space-between" p={12} style={{ background: 'white' }}>
            <Text typography="title-3-semibold">Создание задачи</Text>

            <CrossOutlinedSize24
              aria-label="close-task-form"
              initialColor="secondary"
              onClick={onClose}
            />
          </Flex>
        }
      >
        <Flex direction="column" gap={8} pt={16} pb={footer ? 120 : 24}>
          {children}
        </Flex>
      </BottomSheet>
    )
  }

  return (
    <Modal
      visible={isOpen}
      size="large"
      onClose={onClose}
      actions={[
        <CrossOutlinedSize24
          key="close"
          aria-label="close-task-form"
          initialColor="secondary"
          onClick={onClose}
          data-qa="close-task-form"
        />,
      ]}
      height="full-screen"
      title="Создание задачи"
      footer={footer}
    >
      {children}
    </Modal>
  )
}
