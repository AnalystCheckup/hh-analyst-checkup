# hh-analyst-frontend

Фронтенд-приложение для системы отбора в Школу аналитиков hh.ru.

## Стек

- React
- TypeScript в строгом режиме
- Vite
- React Router
- Redux Toolkit / RTK Query
- Axios
- Vitest / Testing Library / MSW
- Playwright
- ESLint / Prettier / Stylelint
- Docker + Nginx

## Установка

Требуется Node.js `22.17.0` или выше в рамках Node 22 и pnpm `10.32.1` или выше в рамках pnpm 10.

```bash
pnpm install
```

Во время установки запускается `prepare`, который подключает нативные Git hooks из `.githooks`.
Pre-commit hook запускает `lint-staged`.

## Команды

```bash
pnpm dev
pnpm build
pnpm typecheck
pnpm check
pnpm lint
pnpm lint:fix
pnpm lint:staged
pnpm lint:styles
pnpm lint:styles:fix
pnpm test
pnpm test:e2e
pnpm test:e2e:install
pnpm preview
```

## Документация

- [Архитектура](./ARCHITECTURE.md)
- [Тестирование](./TESTING.md)
- [Переменные окружения](./ENV.md)
- [Правила разработки](./CONTRIBUTING.md)

## Production-сборка

```bash
docker build -t hh-analyst-frontend .
docker run --rm -p 8080:80 hh-analyst-frontend
```
