import type { Configuration, ConfigurationUpdate } from '../types'

export const adminSettingsConfigurationFixture: Configuration = {
  status: 'SETUP',
  deadline: '2026-08-04T15:45:00.000Z',
  countTasksWithCoding: 3,
  countTasksWithoutCoding: 2,
  inviteMessage: 'Приглашаем вас пройти отбор в Школу аналитиков.',
  countTasksForTest: 5,
  durationMinutesOfTest: 8,
}

export const activeAdminSettingsConfigurationFixture: Configuration = {
  ...adminSettingsConfigurationFixture,
  status: 'ACTIVE',
}

export const adminSettingsUpdateFixture: ConfigurationUpdate = {
  deadline: new Date(2026, 7, 5, 18, 30).toISOString(),
  countTasksWithCoding: 5,
  countTasksWithoutCoding: 4,
  countTasksForTest: 5,
  durationMinutesOfTest: 8,
  inviteMessage: 'Будем рады видеть вас на отборе!',
}

export const createAdminSettingsInviteEmailHtmlFixture = (
  inviteMessage: string = adminSettingsConfigurationFixture.inviteMessage,
) => `<!doctype html>
<html lang="ru">
  <head><meta charset="utf-8"><title>Приглашение</title></head>
  <body>
    <main>
      <h1>Школа аналитиков</h1>
      <p>${inviteMessage}</p>
      <a href="#">Перейти к отбору</a>
    </main>
  </body>
</html>`

export const adminSettingsInviteEmailHtmlFixture = createAdminSettingsInviteEmailHtmlFixture()
