import { Box, Flex, Loader, NumberInput, Tag, Text } from '@hh.ru/magritte-ui'

import { selectionStatusView } from '../model/constants'
import type { useAdminSettings } from '../model/useAdminSettings'

import { AdminSettingsDeadlineInput } from './AdminSettingsDeadlineInput'

type AdminSettingsModalContentProps = {
  settings: ReturnType<typeof useAdminSettings>
}

export function AdminSettingsModalContent({ settings }: AdminSettingsModalContentProps) {
  const status = settings.configuration
    ? selectionStatusView[settings.configuration.status]
    : selectionStatusView.SETUP
  const isDisabled = settings.isLoading || settings.isSaving || settings.isStarting

  if (settings.isLoading) {
    return (
      <Flex minHeight={220} align="center" justify="center">
        <Loader />
      </Flex>
    )
  }

  return (
    <Flex direction="column" gap={24}>
      <Flex
        align={{ xs: 'flex-start', m: 'center' }}
        justify="space-between"
        direction={{ xs: 'column', m: 'row' }}
        gap={16}
      >
        <Text style="secondary">Дедлайн и количество задач для текущего набора</Text>
        <Tag style={status.style} size="medium">
          {status.label}
        </Tag>
      </Flex>

      <AdminSettingsDeadlineInput
        value={settings.form.deadline}
        selectedDate={settings.deadlineDate}
        disabled={isDisabled || settings.isSelectionActive}
        onChange={settings.setDeadline}
        onDateSelect={settings.setDeadlineDate}
      />

      <Flex direction={{ xs: 'column', m: 'row' }} gap={12}>
        <NumberInput
          value={settings.form.countTasksWithCoding}
          onChange={settings.setCountTasksWithCoding}
          placeholder="С кодом"
          elevatePlaceholder
          size="large"
          min={0}
          disabled={isDisabled || settings.isSelectionActive}
        />
        <NumberInput
          value={settings.form.countTasksWithoutCoding}
          onChange={settings.setCountTasksWithoutCoding}
          placeholder="Без кода"
          elevatePlaceholder
          size="large"
          min={0}
          disabled={isDisabled || settings.isSelectionActive}
        />
      </Flex>

      <Box height={24}>
        {settings.error ? (
          <Text style="negative">{settings.error}</Text>
        ) : settings.success ? (
          <Text style="positive">{settings.success}</Text>
        ) : null}
      </Box>
    </Flex>
  )
}
