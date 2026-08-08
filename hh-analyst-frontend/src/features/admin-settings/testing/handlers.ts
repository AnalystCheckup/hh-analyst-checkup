import { http, HttpResponse } from 'msw'

import type { Configuration, ConfigurationUpdate } from '../types'

import {
  adminSettingsConfigurationFixture,
  adminSettingsInviteEmailHtmlFixture,
  createAdminSettingsInviteEmailHtmlFixture,
} from './fixtures'

const htmlResponse = (html: string) =>
  HttpResponse.text(html, {
    headers: { 'Content-Type': 'text/html; charset=utf-8' },
  })

export const createGetAdminSettingsHandler = (
  configuration: Configuration = adminSettingsConfigurationFixture,
) => http.get('*/settings', () => HttpResponse.json(configuration))

export const updateAdminSettingsHandler = http.patch('*/settings', () => HttpResponse.json(null))

export const startSelectionHandler = http.post('*/settings/startSelection', () =>
  HttpResponse.json(null),
)

export const createPreviewInviteEmailHandler = (
  html: string = adminSettingsInviteEmailHtmlFixture,
) => http.get('*/settings/previewInviteEmail', () => htmlResponse(html))

export const createAdminSettingsFlowHandlers = (
  initialConfiguration: Configuration = adminSettingsConfigurationFixture,
) => {
  let configuration = initialConfiguration

  return [
    http.get('*/settings', () => HttpResponse.json(configuration)),
    http.patch('*/settings', async ({ request }) => {
      const update = (await request.json()) as ConfigurationUpdate

      configuration = {
        status: configuration.status,
        ...update,
      }

      return HttpResponse.json(null)
    }),
    http.post('*/settings/startSelection', () => {
      configuration = {
        ...configuration,
        status: 'ACTIVE',
      }

      return HttpResponse.json(null)
    }),
    http.get('*/settings/previewInviteEmail', () =>
      htmlResponse(createAdminSettingsInviteEmailHtmlFixture(configuration.inviteMessage)),
    ),
  ]
}

export const adminSettingsHandlers = [
  createGetAdminSettingsHandler(),
  updateAdminSettingsHandler,
  startSelectionHandler,
  createPreviewInviteEmailHandler(),
]
