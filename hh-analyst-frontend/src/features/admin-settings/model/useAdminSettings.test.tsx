import { act, renderHook, waitFor } from '@testing-library/react'
import { server } from '@tests/msw/server'

import {
  adminSettingsConfigurationFixture,
  adminSettingsInviteEmailHtmlFixture,
} from '../testing/fixtures'
import { createAdminSettingsFlowHandlers } from '../testing/handlers'

import { useAdminSettings } from './useAdminSettings'

describe('useAdminSettings', () => {
  beforeEach(() => {
    server.use(...createAdminSettingsFlowHandlers())
  })

  it('загружает текст приглашения и HTML-предпросмотр', async () => {
    const { result } = renderHook(() => useAdminSettings(true))

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false)
      expect(result.current.isInviteEmailPreviewLoading).toBe(false)
    })

    expect(result.current.form.inviteMessage).toBe(adminSettingsConfigurationFixture.inviteMessage)
    expect(result.current.form.countTasksForTest).toBe(
      adminSettingsConfigurationFixture.countTasksForTest?.toString(),
    )
    expect(result.current.form.durationMinutesOfTest).toBe(
      adminSettingsConfigurationFixture.durationMinutesOfTest?.toString(),
    )
    expect(result.current.isFormComplete).toBe(true)
    expect(result.current.inviteEmailHtml).toBe(adminSettingsInviteEmailHtmlFixture)
    expect(result.current.inviteEmailPreviewError).toBeNull()
  })

  it('учитывает количество тестовых задач и длительность теста при проверке формы', async () => {
    const { result } = renderHook(() => useAdminSettings(true))

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false)
    })

    act(() => {
      result.current.setCountTasksForTest('')
    })
    expect(result.current.isFormComplete).toBe(false)

    act(() => {
      result.current.setCountTasksForTest('0')
      result.current.setDurationMinutesOfTest('')
    })
    expect(result.current.isFormComplete).toBe(false)

    act(() => {
      result.current.setDurationMinutesOfTest('0')
    })
    expect(result.current.isFormComplete).toBe(true)
  })

  it('сохраняет измененный текст приглашения в конфигурации', async () => {
    const { result } = renderHook(() => useAdminSettings(true))

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false)
    })

    act(() => {
      result.current.setInviteMessage('Новый текст приглашения')
      result.current.setCountTasksForTest('7')
      result.current.setDurationMinutesOfTest('45')
    })

    expect(result.current.form.inviteMessage).toBe('Новый текст приглашения')
    expect(result.current.form.countTasksForTest).toBe('7')
    expect(result.current.form.durationMinutesOfTest).toBe('45')

    act(() => {
      result.current.save()
    })

    await waitFor(() => {
      expect(result.current.success).toBe('Настройки сохранены')
      expect(result.current.inviteEmailHtml).toContain('Новый текст приглашения')
    })

    expect(result.current.form.inviteMessage).toBe('Новый текст приглашения')
    expect(result.current.form.countTasksForTest).toBe('7')
    expect(result.current.form.durationMinutesOfTest).toBe('45')
  })
})
