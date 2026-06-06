# Тестирование

## Единый алгоритм

1. Сначала выбираем минимальный уровень теста:

- unit - чистая логика без React и сети;
- component - один компонент и его UI-состояния;
- integration - связка компонента, роутинга, состояния и API через MSW;
- e2e - критичный пользовательский сценарий в браузере через Playwright.

2. MSW fixtures и handlers кладем рядом с кодом, который ими владеет:

```text
src/features/example/
  Example.tsx
  Example.test.tsx
  testing/
    fixtures.ts
    handlers.ts
```

3. В `testing/fixtures.ts` храним готовые тела ответов и фабрики данных. В `testing/handlers.ts` храним только MSW handlers для этого модуля.

4. Общие handlers, которые нужны всему приложению, лежат в `tests/msw/handlers.ts`. Локальные handlers подключаются в конкретном тесте через `server.use(...)`.

5. `__mocks__` используем только для автоматического module mocking через `vi.mock(...)`, а не для MSW fixtures и handlers.

## Unit-тесты

Unit-тестами покрываются изолированные части логики:

- pure functions;
- formatters;
- validators;
- reducers;
- selectors.

Запуск:

```bash
pnpm test
```

Пример:

```ts
import { describe, expect, it } from 'vitest'

import { formatValue } from './format-value'

describe('formatValue', () => {
  it('formats empty value', () => {
    expect(formatValue(null)).toBe('-')
  })
})
```

## Component-тесты

Component-тестами покрываются UI-компоненты и их состояния:

- `shared/ui`;
- features;
- forms;
- conditional rendering.

Для React-компонентов используем общий helper:

```tsx
import { screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { renderWithProviders } from '../../../tests/render'

import { Example } from './Example'

describe('Example', () => {
  it('renders title', () => {
    renderWithProviders(<Example />)

    expect(screen.getByRole('heading', { name: 'Example' })).toBeInTheDocument()
  })
})
```

## Integration-тесты

Integration-тестами проверяется связка компонентов с API и состоянием:

- компоненты;
- RTK Query;
- MSW;
- состояние приложения.

MSW server автоматически включается в `vitest.setup.ts`. Любой незамоканный запрос падает с ошибкой, чтобы тесты не ходили в реальную сеть.

Пример локальных handlers:

```ts
import { http, HttpResponse } from 'msw'

import { exampleResponse } from './testing/fixtures'

export const exampleHandlers = [http.get('/api/example', () => HttpResponse.json(exampleResponse))]
```

Пример integration-теста:

```tsx
import { screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { renderWithProviders } from '../../../tests/render'
import { server } from '../../../tests/msw/server'

import { Example } from './Example'
import { exampleHandlers } from './testing/handlers'

describe('Example', () => {
  it('renders loaded data', async () => {
    server.use(...exampleHandlers)

    renderWithProviders(<Example />)

    expect(await screen.findByText('Loaded value')).toBeInTheDocument()
  })
})
```

## E2E-тесты

E2E-тестами покрываются основные пользовательские сценарии в браузере:

- login flow;
- critical user journeys;
- checkout/order flow;
- profile update.

Запуск:

```bash
pnpm test:e2e
```

Для API-моков в Playwright используем `tests/e2e/fixtures.ts`:

```ts
import { test, expect } from './fixtures'
import { exampleResponse } from '../../src/features/example/testing/fixtures'

test('opens example page', async ({ page, mockApi }) => {
  await mockApi.get('/api/example', { body: exampleResponse })

  await page.goto('/example')

  await expect(page.getByRole('heading', { name: 'Example' })).toBeVisible()
})
```

## Правила для моков

- Fixture не должна знать о MSW или Playwright, это просто данные.
- Handler не должен генерировать сложное состояние, только связывать endpoint и fixture.
- Один тест может переопределять handler через `server.use(...)`, но после теста MSW сбросит его автоматически.
- Для error/loading/empty состояний делаем отдельные fixtures: `exampleSuccess`, `exampleEmpty`, `exampleError`.
- Если endpoint используется многими модулями, переносим handler в `tests/msw/handlers.ts`, но данные все равно лучше держать рядом с доменным владельцем.
- Для component/unit тестов рядом с самим тестом удобно делать локальный `renderXxx` helper с дефолтными пропсами и переопределяемыми overrides.
