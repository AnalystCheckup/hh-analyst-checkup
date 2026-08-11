import type { Locator } from '@playwright/test'

import { expect, test } from '../fixtures'
import { mockAdminSettingsFlow, waitForAdminSettingsModal } from '../helpers/admin-settings'
import { mockGetCandidates, waitForAdminUsersPageLoaded } from '../helpers/admin-users'

import { adminSettingsConfigurationFixture } from '@/features/admin-settings/testing/fixtures'

async function replaceTextboxValue(textbox: Locator, value: string) {
  await textbox.fill(value)
  await expect(textbox).toHaveValue(value)
}

async function replaceNumberInputValue(textbox: Locator, value: string) {
  await textbox.click()
  await textbox.press(process.platform === 'darwin' ? 'Meta+A' : 'Control+A')
  await textbox.pressSequentially(value)
  await textbox.blur()
  await expect(textbox).toHaveValue(value)
}

async function clearNumberInputValue(textbox: Locator) {
  await textbox.click()
  await textbox.press(process.platform === 'darwin' ? 'Meta+A' : 'Control+A')
  await textbox.press('Backspace')
  await textbox.blur()
  await expect(textbox).toHaveValue('')
}

test.describe('Admin Settings', () => {
  test('открывает настройки из хедера и сохраняет текущие query-параметры', async ({
    page,
    mockApi,
  }) => {
    await mockGetCandidates(page, mockApi)
    await mockAdminSettingsFlow(page, mockApi)

    await page.goto('/admin-panel/users?status=PASS')
    await waitForAdminUsersPageLoaded(page)

    await page.getByRole('button', { name: 'Настройки' }).click()

    const dialog = await waitForAdminSettingsModal(page)

    await expect(page).toHaveURL(/status=PASS/)
    await expect(page).toHaveURL(/modal=settings/)
    await expect(dialog.getByText('Настройка')).toBeVisible()

    await page.getByRole('button', { name: 'Закрыть' }).click()

    await expect(page).not.toHaveURL(/modal=/)
    await expect(page).toHaveURL(/status=PASS/)
  })

  test('сохраняет дедлайн и количество задач', async ({ page, mockApi }) => {
    const flow = await mockAdminSettingsFlow(page, mockApi)
    const expectedUpdate = {
      deadline: new Date(2026, 7, 5, 18, 30).toISOString(),
      countTasksWithCoding: 5,
      countTasksWithoutCoding: 4,
      countTasksForTest: 5,
      durationMinutesOfTest: 8,
      inviteMessage: adminSettingsConfigurationFixture.inviteMessage,
    }

    await mockGetCandidates(page, mockApi)
    await page.goto('/admin-panel/users?modal=settings')

    const dialog = await waitForAdminSettingsModal(page)

    await replaceTextboxValue(
      dialog.getByRole('textbox', { name: 'Дедлайн', exact: true }),
      '05.08.2026, 18:30',
    )
    await replaceNumberInputValue(
      dialog.getByRole('textbox', { name: 'С кодом', exact: true }),
      expectedUpdate.countTasksWithCoding.toString(),
    )
    await replaceNumberInputValue(
      dialog.getByRole('textbox', { name: 'Тестовых задач', exact: true }),
      expectedUpdate.countTasksForTest.toString(),
    )

    await replaceNumberInputValue(
      dialog.getByRole('textbox', { name: 'Длительность теста, мин.', exact: true }),
      expectedUpdate.durationMinutesOfTest.toString(),
    )

    await replaceNumberInputValue(
      dialog.getByRole('textbox', { name: 'Без кода', exact: true }),
      expectedUpdate.countTasksWithoutCoding.toString(),
    )

    await page.getByRole('button', { name: 'Сохранить' }).click()

    await expect.poll(() => flow.getUpdates().at(-1)).toEqual(expectedUpdate)
    await expect(dialog.getByText('Настройки сохранены')).toBeVisible()
    expect(flow.getConfiguration()).toEqual({
      status: adminSettingsConfigurationFixture.status,
      ...expectedUpdate,
    })
  })

  test('сохраняет настройки перед запуском отбора', async ({ page, mockApi }) => {
    const flow = await mockAdminSettingsFlow(page, mockApi)
    const expectedUpdate = {
      deadline: new Date(2026, 7, 6, 19, 45).toISOString(),
      countTasksWithCoding: 6,
      countTasksWithoutCoding: 3,
      countTasksForTest: 3,
      durationMinutesOfTest: 4,
      inviteMessage: adminSettingsConfigurationFixture.inviteMessage,
    }

    await mockGetCandidates(page, mockApi)
    await page.goto('/admin-panel/users?modal=settings')

    const dialog = await waitForAdminSettingsModal(page)

    await replaceTextboxValue(
      dialog.getByRole('textbox', { name: 'Дедлайн', exact: true }),
      '06.08.2026, 19:45',
    )
    await replaceNumberInputValue(
      dialog.getByRole('textbox', { name: 'С кодом', exact: true }),
      expectedUpdate.countTasksWithCoding.toString(),
    )
    await replaceNumberInputValue(
      dialog.getByRole('textbox', { name: 'Без кода', exact: true }),
      expectedUpdate.countTasksWithoutCoding.toString(),
    )
    await replaceNumberInputValue(
      dialog.getByRole('textbox', { name: 'Тестовых задач', exact: true }),
      expectedUpdate.countTasksForTest.toString(),
    )

    await replaceNumberInputValue(
      dialog.getByRole('textbox', { name: 'Длительность теста, мин.', exact: true }),
      expectedUpdate.durationMinutesOfTest.toString(),
    )

    await page.getByRole('button', { name: 'Начать отбор' }).click()

    await expect.poll(() => flow.getUpdates().at(-1)).toEqual(expectedUpdate)
    await expect.poll(() => flow.getStartRequestsCount()).toBe(1)
    await expect(dialog.getByText('Отбор идет')).toBeVisible()
    expect(flow.getConfiguration()).toEqual({
      status: 'ACTIVE',
      ...expectedUpdate,
    })
  })

  test('не запускает отбор без параметров теста и принимает нулевые значения', async ({
    page,
    mockApi,
  }) => {
    await mockAdminSettingsFlow(page, mockApi)
    await mockGetCandidates(page, mockApi)
    await page.goto('/admin-panel/users?modal=settings')

    const dialog = await waitForAdminSettingsModal(page)
    const startButton = dialog.getByRole('button', { name: 'Начать отбор' })
    const testTasksInput = dialog.getByRole('textbox', { name: 'Тестовых задач', exact: true })
    const durationInput = dialog.getByRole('textbox', {
      name: 'Длительность теста, мин.',
      exact: true,
    })

    await expect(startButton).toBeEnabled()

    await clearNumberInputValue(testTasksInput)
    await expect(startButton).toBeDisabled()

    await replaceNumberInputValue(testTasksInput, '0')
    await expect(startButton).toBeEnabled()

    await clearNumberInputValue(durationInput)
    await expect(startButton).toBeDisabled()

    await replaceNumberInputValue(durationInput, '0')
    await expect(startButton).toBeEnabled()
  })
})
