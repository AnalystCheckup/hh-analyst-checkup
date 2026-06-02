# Тестирование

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

## Component-тесты

Component-тестами покрываются UI-компоненты и их состояния:

- `shared/ui`;
- features;
- forms;
- conditional rendering.

## Integration-тесты

Integration-тестами проверяется связка компонентов с API и состоянием:

- компоненты;
- RTK Query;
- MSW;
- состояние приложения.

Общие MSW handlers можно хранить в `tests/msw`, локальные handlers - рядом с тестируемой feature.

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
