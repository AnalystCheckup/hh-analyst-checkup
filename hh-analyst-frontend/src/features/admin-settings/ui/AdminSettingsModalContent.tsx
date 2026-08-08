import {
  Box,
  Flex,
  Loader,
  NumberInput,
  Tag,
  Text,
  TextArea,
  TextAreaGrowLimiter,
  useBreakpoint,
} from '@hh.ru/magritte-ui'

import { selectionStatusView } from '../model/constants'
import type { useAdminSettings } from '../model/useAdminSettings'

import { AdminSettingsDeadlineInput } from './AdminSettingsDeadlineInput'
import { AdminSettingsInviteEmailPreview } from './AdminSettingsInviteEmailPreview'

type AdminSettingsModalContentProps = {
  settings: ReturnType<typeof useAdminSettings>
}

export function AdminSettingsModalContent({ settings }: AdminSettingsModalContentProps) {
  const status = settings.configuration
    ? selectionStatusView[settings.configuration.status]
    : selectionStatusView.SETUP
  const isDisabled = settings.isLoading || settings.isSaving || settings.isStarting
  const { isMobile } = useBreakpoint()

  if (settings.isLoading) {
    return (
      <Flex minHeight={220} align="center" justify="center">
        <Loader />
      </Flex>
    )
  }

  return (
    <Flex direction="column" gap={isMobile ? 12 : 24}>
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
      <Flex direction={{ xs: 'column', m: 'row' }} gap={12}>
        <NumberInput
          value={settings.form.countTasksForTest}
          onChange={settings.setCountTasksForTest}
          placeholder="Тестовых задач"
          elevatePlaceholder
          size="large"
          min={0}
          disabled={isDisabled || settings.isSelectionActive}
        />
        <NumberInput
          value={settings.form.durationMinutesOfTest}
          onChange={settings.setDurationMinutesOfTest}
          placeholder="Длительность теста, мин."
          elevatePlaceholder
          size="large"
          min={0}
          disabled={isDisabled || settings.isSelectionActive}
        />
      </Flex>

      <div>
        <TextAreaGrowLimiter>
          <TextArea
            value={settings.form.inviteMessage}
            placeholder="Текст приглашения"
            layout="hug"
            size="large"
            elevatePlaceholder
            minHeight={112}
            disabled={isDisabled || settings.isSelectionActive}
            onChange={(event) => {
              settings.setInviteMessage(event.currentTarget.value)
            }}
          />
        </TextAreaGrowLimiter>
      </div>

      <AdminSettingsInviteEmailPreview
        html={settings.inviteEmailHtml}
        isLoading={settings.isInviteEmailPreviewLoading}
        error={settings.inviteEmailPreviewError}
      />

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
