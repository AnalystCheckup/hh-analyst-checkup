import { defineConfig, devices } from '@playwright/test'

const isCi = Boolean(process.env.CI)
const isDocker = Boolean(process.env.PLAYWRIGHT_DOCKER)
const baseURL =
  process.env.PLAYWRIGHT_BASE_URL ?? (isDocker ? 'http://127.0.0.1:5173' : 'http://127.0.0.1:4173')

/**
 * Read environment variables from file.
 * https://github.com/motdotla/dotenv
 */
// import dotenv from 'dotenv'
// import path from 'path'
// dotenv.config({ path: path.resolve(__dirname, '.env') })

export default defineConfig({
  testDir: './tests/e2e',

  // Запуск тестов параллельно
  fullyParallel: true,

  // Запрет на запуск пустых тестов
  forbidOnly: !!process.env.CI,

  // Повторные запуски в CI
  retries: isCi ? 2 : 0,

  ...(isCi ? { workers: 1 } : {}),

  // Reporter
  reporter: isCi
    ? [['github'], ['html', { outputFolder: 'playwright-report' }]]
    : [['html', { outputFolder: 'playwright-report' }], ['list']],

  // Общие настройки для всех проектов
  use: {
    baseURL,
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
    actionTimeout: 5000,
    navigationTimeout: 10000,
  },

  // В Docker фронтенд запускается compose-сервисом, Playwright только подключается к нему.
  // Для обычного запуска сначала собираем приложение, затем поднимаем preview-сервер.
  ...(isDocker
    ? {}
    : {
        webServer: {
          command: 'pnpm build && pnpm preview --host 127.0.0.1',
          url: baseURL,
          reuseExistingServer: !isCi,
          stdout: 'pipe' as const,
          timeout: 120 * 1000, // 2 минуты на сборку
        },
      }),

  // Проекты для разных браузеров (опционально)
  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
    },
    // {
    //   name: 'firefox',
    //   use: { ...devices['Desktop Firefox'] },
    // },
    // {
    //   name: 'webkit',
    //   use: { ...devices['Desktop Safari'] },
    // },
  ],
})
