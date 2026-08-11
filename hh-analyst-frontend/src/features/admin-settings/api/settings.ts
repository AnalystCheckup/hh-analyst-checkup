import type { Configuration, ConfigurationUpdate } from '../types'

import { apiRequest } from '@/shared/api'

export function getConfiguration(): Promise<Configuration> {
  return apiRequest<Configuration>({
    method: 'GET',
    url: '/settings',
  })
}

export function changeConfiguration(configuration: ConfigurationUpdate): Promise<void> {
  return apiRequest({
    method: 'PATCH',
    url: '/settings',
    data: configuration,
  })
}

export function startSelection(): Promise<void> {
  return apiRequest({
    method: 'POST',
    url: '/settings/startSelection',
  })
}

export function previewInviteEmail(): Promise<string> {
  return apiRequest<string>({
    method: 'GET',
    url: '/settings/previewInviteEmail',
  })
}
