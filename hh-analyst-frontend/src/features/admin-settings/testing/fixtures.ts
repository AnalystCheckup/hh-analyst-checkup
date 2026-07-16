import type { Configuration, ConfigurationUpdate } from '../types'

export const adminSettingsConfigurationFixture: Configuration = {
  status: 'SETUP',
  deadline: '2026-08-04T15:45:00.000Z',
  countTasksWithCoding: 3,
  countTasksWithoutCoding: 2,
}

export const activeAdminSettingsConfigurationFixture: Configuration = {
  ...adminSettingsConfigurationFixture,
  status: 'ACTIVE',
}

export const adminSettingsUpdateFixture: ConfigurationUpdate = {
  deadline: new Date(2026, 7, 5, 18, 30).toISOString(),
  countTasksWithCoding: 5,
  countTasksWithoutCoding: 4,
}
