import { BottomSheet, Flex, Modal, Text, useBreakpoint } from '@hh.ru/magritte-ui'
import { CrossOutlinedSize24 } from '@hh.ru/magritte-ui/icon'

import { useAdminSettings } from '../model/useAdminSettings'

import { AdminSettingsModalContent } from './AdminSettingsModalContent'
import { AdminSettingsModalFooter } from './AdminSettingsModalFooter'

type AdminSettingsModalProps = {
  isOpen: boolean
  onClose: () => void
}

export function AdminSettingsModal({ isOpen, onClose }: AdminSettingsModalProps) {
  const { isMobile } = useBreakpoint()
  const settings = useAdminSettings(isOpen)

  const content = <AdminSettingsModalContent settings={settings} />

  const footer = <AdminSettingsModalFooter settings={settings} onClose={onClose} />

  if (isMobile) {
    return (
      <BottomSheet
        visible={isOpen}
        showDivider={false}
        onClose={onClose}
        footer={footer}
        header={
          <Flex
            width="100%"
            justify="space-between"
            align="center"
            direction="row"
            p={12}
            style={{
              background: 'var(--magritte-color-component-bottom-sheet-background-content-v24-7-0)',
            }}
          >
            <Text typography="title-3-semibold">Настройки</Text>
            <CrossOutlinedSize24
              aria-label="close-settings"
              initialColor="secondary"
              onClick={onClose}
              data-qa="close-settings"
            />
          </Flex>
        }
      >
        <Flex direction="column" pt={25} pb={120}>
          {content}
        </Flex>
      </BottomSheet>
    )
  }

  return (
    <Modal
      visible={isOpen}
      titleAlignment="left"
      title="Настройки"
      position="right"
      onClose={onClose}
      actions={[
        <CrossOutlinedSize24
          key="close"
          aria-label="close-settings"
          initialColor="secondary"
          onClick={onClose}
          data-qa="close-settings"
        />,
      ]}
      footer={footer}
    >
      <div style={{ minWidth: '400px', padding: '8px 0' }}>{content}</div>
    </Modal>
  )
}
