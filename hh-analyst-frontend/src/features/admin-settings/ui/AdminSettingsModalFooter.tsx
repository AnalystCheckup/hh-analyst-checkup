import { ActionBar, Button, Flex, useBreakpoint } from '@hh.ru/magritte-ui'

import type { useAdminSettings } from '../model/useAdminSettings'

type AdminSettingsModalFooter = {
  settings: ReturnType<typeof useAdminSettings>
  onClose: () => void
}

export function AdminSettingsModalFooter({ settings, onClose }: AdminSettingsModalFooter) {
  const isMobile = useBreakpoint().isMobile
  const isBusy = settings.isLoading || settings.isSaving || settings.isStarting
  const isLocked = isBusy || settings.isSelectionActive

  return (
    <Flex width="100%" direction="column" gap={15}>
      <ActionBar
        type="horizontal"
        padding={isMobile ? 12 : 24}
        vertPadding={35}
        showDivider={false}
        primaryActions={
          <>
            <Button
              mode="secondary"
              style="neutral"
              disabled={isLocked}
              loading={settings.isSaving}
              onClick={settings.save}
            >
              Сохранить
            </Button>
            <Button
              mode="primary"
              style="accent"
              disabled={isLocked || !settings.isFormComplete}
              loading={settings.isStarting}
              onClick={settings.start}
            >
              Начать отбор
            </Button>
          </>
        }
        secondaryActions={
          <Button mode="tertiary" style="neutral" onClick={onClose}>
            Закрыть
          </Button>
        }
      />
    </Flex>
  )
}
