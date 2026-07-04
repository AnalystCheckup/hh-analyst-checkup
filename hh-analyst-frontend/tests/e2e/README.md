# E2E Тесты

E2E-тесты используют Playwright и проверяют текущие браузерные сценарии приложения.

## Структура

```text
tests/e2e/
  fixtures.ts
  helpers/
    admin-panel.ts
    admin-users.ts
  specs/
    admin-panel.spec.ts
    admin-users.spec.ts
    auth.spec.ts
```

Сейчас покрыто:

- отображение списка задач в админке;
- пустое состояние списка;
- открытие и закрытие фильтров;
- ввод поискового запроса;
- отображение списка абитуриентов;
- фильтрация и сортировка абитуриентов через query-параметры;
- создание абитуриента и администратора;
- смена статуса кандидата;
- редирект неавторизованного пользователя с `/admin-panel` на `/401`.

## Запуск

```bash
pnpm test:e2e:install
pnpm test:e2e
```

По умолчанию Playwright собирает фронтенд, запускает `vite preview` на `http://127.0.0.1:4173` и гоняет Chromium.

Запуск отдельного файла:

```bash
pnpm test:e2e tests/e2e/specs/admin-panel.spec.ts
```

Запуск с видимым браузером:

```bash
pnpm test:e2e --headed
```

## Docker

Если фронтенд уже поднят в Docker на `5173`, можно не запускать локальную сборку и preview:

```bash
docker compose -f docker-compose.dev.yml up -d frontend
PLAYWRIGHT_DOCKER=1 PLAYWRIGHT_BASE_URL=http://127.0.0.1:5173 pnpm test:e2e
```

## Моки API

`tests/e2e/fixtures.ts` экспортирует `test`, `expect` и `mockApi`. Fixture автоматически добавляет тестового пользователя в `localStorage`, чтобы сценарии могли открывать защищенную админку напрямую.

```ts
import { expect, test } from '../fixtures'
import { mockGetTasks } from '../helpers/admin-panel'

test('показывает список задач', async ({ page, mockApi }) => {
  await mockGetTasks(page, mockApi)

  await page.goto('/admin-panel')

  await expect(page.getByText('SQL-анализ')).toBeVisible()
})
```

Для проверки неавторизованного сценария импортируй базовый Playwright `test` из `@playwright/test`, чтобы не подключать авторизующий fixture.

## Отладка

При падении сохраняются screenshot, video и trace. HTML-отчет можно открыть командой:

```bash
pnpm exec playwright show-report
```
