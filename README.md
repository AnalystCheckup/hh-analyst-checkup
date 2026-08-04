# hh-analyst-checkup

система отбора в школу аналитиков hh.ru

## Документация

- **Бэкенд:** [hh-analyst-backend/README.md](hh-analyst-backend/README.md), документы — в [hh-analyst-backend/docs](hh-analyst-backend/docs)
- **Фронтенд:** [hh-analyst-frontend/docs](hh-analyst-frontend/docs)

Предварительная проверка открытых заданий через LLM:

- [Как устроен модуль](hh-analyst-backend/app/src/main/java/ru/hh/school/analyst/ai/README.md) — коротко: подключение, ключи, схема работы
- [API для фронтенда](hh-analyst-backend/docs/AI_REVIEW_API.md) — какие методы дёргать и что показывать пользователю
- [Описание всех файлов](hh-analyst-backend/docs/AI_MODULE.md) — подробно, по каждому классу

## Docker

Команды выполняются из корня репозитория.

### Development

Поднять весь dev-контур:

```bash
docker compose -f docker-compose.dev.yml up -d --build
```

Поднять только backend-инфраструктуру:

```bash
docker compose -f docker-compose.dev.yml up -d postgres minio
```

Поднять backend вместе с инфраструктурой:

```bash
docker compose -f docker-compose.dev.yml up -d --build postgres minio app
```

Поднять frontend в Docker:

```bash
docker compose -f docker-compose.dev.yml up -d frontend
```

Dev-адреса:

- frontend: http://localhost:5173
- backend: http://localhost:8080
- postgres: localhost:5433
- minio: http://localhost:9000
- minio console: http://localhost:9001

Остановить dev-контур:

```bash
docker compose -f docker-compose.dev.yml down
```

### Production

Поднять production-контур:

```bash
docker compose -f docker-compose.yml up -d --build
```

Поднять только backend-инфраструктуру:

```bash
docker compose -f docker-compose.yml up -d postgres minio
```

Поднять backend вместе с инфраструктурой:

```bash
docker compose -f docker-compose.yml up -d --build postgres minio app
```

Поднять frontend production-сборкой:

```bash
docker compose -f docker-compose.yml up -d --build frontend
```

Production-адреса:

- frontend: http://localhost
- backend: http://localhost:8080
- minio: http://localhost:9000
- minio console: http://localhost:9001

Остановить production-контур:

```bash
docker compose -f docker-compose.yml down
```

### Проверка конфигурации

```bash
docker compose -f docker-compose.dev.yml config
docker compose -f docker-compose.yml config
```

## E2E Тесты

E2E тесты находятся в `hh-analyst-frontend/tests/e2e/` и используют Playwright.

### Быстрый старт

```bash
cd hh-analyst-frontend

# Установка браузеров
pnpm test:e2e:install

# Запуск (автоматически собирает фронтенд)
pnpm test:e2e
```

### E2E с Docker

```bash
# Подними фронтенд
docker compose -f docker-compose.dev.yml up -d frontend

# Запусти тесты (фронтенд уже запущен)
PLAYWRIGHT_DOCKER=1 PLAYWRIGHT_BASE_URL=http://localhost:5173 pnpm test:e2e
```

### Подробная документация

Смотри `hh-analyst-frontend/tests/e2e/README.md` для полной документации по:

- Настройке окружения
- Мокам API
- Отладке и trace viewer
- CI/CD интеграции
