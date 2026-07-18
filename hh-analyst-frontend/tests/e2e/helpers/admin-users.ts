import type { Locator, Page } from '@playwright/test'

import type { ApiMock } from '../fixtures'

import { candidatesFixture, createdAdminFixture } from '@/features/admin-users/testing/fixtures'
import type { Candidate } from '@/features/admin-users/types'

// ==================== МОКИ СПИСКА КАНДИДАТОВ ====================

export async function mockGetCandidates(
  _page: Page,
  mockApi: ApiMock,
  candidates: Candidate[] = candidatesFixture,
) {
  await mockApi.route(/\/admin\/dashboard\/candidates(?:\?.*)?$/, async (route) => {
    if (route.request().method() !== 'GET') {
      await route.fallback()
      return
    }

    await route.fulfill({
      contentType: 'application/json',
      json: candidates,
      status: 200,
    })
  })
}

// ==================== МОКИ ПРИГЛАШЕНИЙ ====================

export async function mockSendMagicLinks(_page: Page, mockApi: ApiMock) {
  await mockApi.post('/magicLinks/send', { body: null })
}

export async function mockSendMagicLinksViaFile(_page: Page, mockApi: ApiMock) {
  await mockApi.post('/magicLinks/sendFile', { body: null })
}

// ==================== МОКИ АДМИНОВ ====================

export async function mockCreateAdmin(_page: Page, mockApi: ApiMock) {
  await mockApi.post('/admin/users', { body: createdAdminFixture, status: 201 })
}

// ==================== МОКИ СТАТУСА КАНДИДАТА ====================

export async function mockSetSelectionResult(_page: Page, mockApi: ApiMock, userId: number) {
  await mockApi.patch(`/admin/candidates/${userId.toString()}/selectionResult`, { body: null })
}

// ==================== ХЕЛПЕРЫ ДЛЯ UI ====================

export async function waitForAdminUsersPageLoaded(page: Page) {
  await page.waitForLoadState('domcontentloaded')
  await page.getByRole('button', { name: 'Отправить приглашения' }).waitFor()
}

export function getCandidateCard(page: Page, email: string): Locator {
  return page.getByRole('button').filter({ has: page.getByText(email, { exact: true }) })
}

export async function runAndWaitForCandidatesRequest(
  page: Page,
  action: () => Promise<void>,
): Promise<URLSearchParams> {
  const requestPromise = page.waitForRequest((request) => {
    const url = new URL(request.url())

    return request.method() === 'GET' && url.pathname.endsWith('/api/admin/dashboard/candidates')
  })

  await action()

  const request = await requestPromise

  return new URL(request.url()).searchParams
}

export async function openCreateCandidateModal(page: Page) {
  await page.getByRole('button', { name: 'Отправить приглашения' }).click()
}

export async function openCreateAdminModal(page: Page) {
  await page.getByRole('button', { name: 'Создать админа' }).click()
}
