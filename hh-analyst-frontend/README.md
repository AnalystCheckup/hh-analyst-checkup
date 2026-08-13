# hh-analyst-frontend

Фронтенд системы отбора в Школу аналитиков hh.ru. Приложение содержит личный кабинет
абитуриента, административную панель, управление заданиями и кандидатами, проверку ответов и
настройки этапов отбора.

## Стек

- React 19 и TypeScript в строгом режиме;
- Vite и React Compiler;
- React Router;
- Redux Toolkit и RTK Query;
- Axios;
- Magritte UI и SCSS;
- Vitest, Testing Library и MSW;
- Playwright для E2E;
- ESLint, Prettier и Stylelint.

## Требования

- Node.js `>=22.17.0 <23`;
- pnpm `>=10.32.1 <11`;
- backend на `http://localhost:8080`, если нужен локальный API.

Версии Node.js и pnpm ограничены в `package.json`. Другие major-версии могут работать, но не
считаются поддерживаемыми проектом.

## Быстрый старт

```bash
corepack enable
pnpm install
cp .env.example .env
pnpm dev
```

Приложение откроется на [http://localhost:5173](http://localhost:5173).

По умолчанию запросы на `/api` проксируются Vite на `http://localhost:8080`. Другой адрес backend
можно задать без изменения клиентского base URL:

```bash
VITE_API_PROXY_TARGET=http://localhost:8081 pnpm dev
```

### Запуск вместе с backend

Из корня репозитория:

```bash
docker compose -f docker-compose.dev.yml up -d --build
```

Основные адреса:

- frontend: [http://localhost:5173](http://localhost:5173);
- backend: [http://localhost:8080](http://localhost:8080);
- pgAdmin: [http://localhost:5050](http://localhost:5050);
- MinIO: [http://localhost:9001](http://localhost:9001).

## Команды

| Команда             | Назначение                                      |
| ------------------- | ----------------------------------------------- |
| `pnpm dev`          | Запустить Vite dev server                       |
| `pnpm build`        | Проверить типы и собрать production bundle      |
| `pnpm preview`      | Локально открыть production-сборку              |
| `pnpm typecheck`    | Запустить TypeScript без сборки                 |
| `pnpm lint`         | Проверить TypeScript и TSX через ESLint         |
| `pnpm lint:styles`  | Проверить SCSS и CSS через Stylelint            |
| `pnpm format:check` | Проверить форматирование                        |
| `pnpm test`         | Запустить unit и component/integration тесты    |
| `pnpm test:watch`   | Запустить Vitest в watch-режиме                 |
| `pnpm test:e2e`     | Запустить E2E-тесты Playwright                  |
| `pnpm check`        | Выполнить основные проверки и production-сборку |

Перед Pull Request рекомендуется выполнять:

```bash
pnpm check
pnpm format:check
```

## Переменные окружения

| Переменная              | По умолчанию            | Описание                                      |
| ----------------------- | ----------------------- | --------------------------------------------- |
| `VITE_API_BASE_URL`     | `/api`                  | Base URL, который использует Axios в браузере |
| `VITE_API_PROXY_TARGET` | `http://localhost:8080` | Backend для Vite proxy в dev-режиме           |
| `VITE_APP_ENV`          | `local`                 | Текущее окружение приложения                  |

В клиентский bundle попадают только переменные с префиксом `VITE_`. Они видны пользователю,
поэтому токены, пароли и другие секреты хранить в них нельзя.

## Структура проекта

Проект следует Feature-Sliced Design:

```text
src/
  app/       # инициализация, store, providers, router, глобальные стили
  pages/     # компоненты маршрутов
  widgets/   # крупные самостоятельные блоки страниц
  features/  # пользовательские сценарии и их API/model/ui
  entities/  # общие бизнес-сущности
  shared/    # API-клиент, конфигурация, типы, утилиты и UI-kit
tests/
  msw/       # общая тестовая API-инфраструктура
  e2e/       # Playwright fixtures, helpers и specs
```

Допустимое направление зависимостей:

```text
app -> pages -> widgets -> features -> entities -> shared
```

Слайс, который используется снаружи, должен экспортировать публичный API через `index.ts`.
Внутри одного слайса допустимы относительные импорты.

## API и данные

- Общий Axios instance расположен в `src/shared/api`.
- Запросы конкретного сценария размещаются в `features/<feature>/api`.
- Компоненты не должны выполнять HTTP-запросы напрямую.
- DTO желательно отделять от UI-моделей и нормализовывать на границе API.
- Для запросов включён `withCredentials`, потому что авторизация использует cookie.

Backend и frontend разделяют часть строковых enum-контрактов. При добавлении нового значения на
backend нужно обновить frontend union-тип, отображение, фильтры, мапперы и тестовые fixtures.
TypeScript не защищает от нового значения, пришедшего из production API во время выполнения.

API-ошибка должна превращаться в явное состояние интерфейса: сообщение рядом с действием,
empty/error screen или специальное доменное состояние. Нельзя оставлять необработанный Promise,
показывать только `console.error` или навсегда сохранять loading-состояние после ошибки.

## Авторизация и маршруты

Основные роли:

- `CANDIDATE` - профиль, задания и тесты абитуриента;
- `ADMIN` - задания, кандидаты, ревью и настройки;
- `SUPER_ADMIN` - возможности администратора и управление администраторами.

Защищённые маршруты проходят через `PrivateRoute`. Он загружает текущую сессию и перенаправляет
пользователя на login, `401` или `403` в зависимости от состояния авторизации и роли.

Для локальной разработки используйте один hostname последовательно. Cookie, созданная для
`localhost`, может не работать при открытии frontend через `127.0.0.1`, и наоборот.

## UI и адаптив

- Основные компоненты берутся из Magritte UI.
- Мобильные модальные сценарии обычно используют `BottomSheet`, desktop-сценарии - `Modal`.
- Для адаптива используется `useBreakpoint`, а не ручное чтение ширины окна в компонентах.
- Header и footer мобильного BottomSheet должны иметь собственный непрозрачный фон, если контент
  прокручивается под ними.
- Текст и контролы нужно проверять как минимум на мобильной и desktop-ширине.

## Тестирование

Используется несколько уровней тестов:

- unit для чистых функций, validators и mappers;
- component для UI-состояний и взаимодействий;
- integration для React, store, router и API через MSW;
- E2E для критичных пользовательских сценариев.

MSW server настроен так, чтобы незамоканный запрос завершал тест ошибкой. Fixtures и handlers,
которыми владеет одна feature, хранятся рядом с ней в `testing/`. Общие handlers находятся в
`tests/msw`.

Для исправления production-багов добавляйте регрессионный тест, который воспроизводит конкретные
входные данные или состояние, вызвавшие падение.

## Важные нюансы

- Не используйте `localStorage` и `sessionStorage` напрямую вне `shared/lib/storage`.
- Magic link token нельзя сохранять в постоянном storage; после авторизации его нужно удалить из
  URL.
- Не смешивайте DTO backend и presentation-модели, если API допускает `null` или меняющиеся enum.
- Loading и error state сбрасываются перед повторным запросом, а loading завершается в `finally`.
- При изменении URL-фильтров учитывайте pagination: смена фильтра обычно должна возвращать первую
  страницу.
- Pre-commit hook запускает `lint-staged`; hooks подключаются командой `prepare` после
  `pnpm install`.

## Production-сборка

```bash
pnpm build
pnpm preview
```

Результат сборки находится в `dist/`. `pnpm preview` предназначен только для локальной проверки,
а не для production-хостинга. В общем Docker-контуре статика обслуживается Nginx, который также
проксирует `/api`, Swagger и файлы MinIO.

## Быстрая диагностика

- Если `5173` занят, проверьте уже запущенный Vite или frontend-контейнер, прежде чем использовать
  другой порт.
- Если UI открывается, но API недоступен, проверьте backend на `8080` и значение
  `VITE_API_BASE_URL`.
- Если после смены hostname пропала сессия, откройте frontend и backend через один и тот же
  hostname (`localhost` либо `127.0.0.1`).
- Если тест неожиданно делает реальный запрос, добавьте или подключите MSW handler вместо
  отключения проверки незамоканных запросов.
- После изменения `.env` перезапустите Vite: переменные окружения читаются при старте процесса.

## Документация

- [Архитектура](./docs/ARCHITECTURE.md)
- [Правила разработки](./docs/CONTRIBUTING.md)
- [Тестирование](./docs/TESTING.md)
- [Переменные окружения](./docs/ENV.md)
- [Документация E2E](./tests/e2e/README.md)

Backend и общая инфраструктура описаны в [корневом README](../README.md).
