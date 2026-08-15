# hh-analyst-checkup

Система отбора кандидатов в Школу аналитиков hh.ru: рассылка приглашений, выдача персональных
наборов заданий, приём работ, проверка и итоговое решение по кандидату.

## Документация

Начать стоит отсюда — эти документы объясняют, что происходит и зачем:

| Документ | О чём |
|---|---|
| [Продукт](docs/PRODUCT.md) | что система делает, для кого, где её границы и почему решения такие |
| [Процесс отбора](docs/SELECTION_PROCESS.md) | весь цикл от подготовки до итога, глазами администратора и кандидата |
| [Глоссарий](docs/GLOSSARY.md) | термины продукта и их соответствие сущностям в коде |
| [Контуры и деплой](docs/ENVIRONMENTS.md) | запуск, различия dev и production, CI, деплой, процесс работы команды |

Дальше — по частям системы:

| Часть | Документация |
|---|---|
| **Бэкенд** | [hh-analyst-backend/README.md](hh-analyst-backend/README.md) — оттуда ссылки на архитектуру, доменную модель, API, безопасность, конфигурацию, хранилище и модуль проверки через LLM |
| **Фронтенд** | [hh-analyst-frontend/README.md](hh-analyst-frontend/README.md) — оттуда ссылки на архитектуру, правила разработки, тестирование, переменные окружения и E2E |

## Быстрый старт

Нужен Docker. Все команды выполняются из корня репозитория.

```bash
cp hh-analyst-backend/.env.example hh-analyst-backend/.env.dev
```

```bash
docker compose -f docker-compose.dev.yml up -d --build
```

- Фронтенд — http://localhost:5173
- Бэкенд — http://localhost:8080
- Swagger UI — http://localhost:8080/swagger-ui.html

Остановить:

```bash
docker compose -f docker-compose.dev.yml down
```

Остальные варианты запуска, адреса инфраструктуры и production-контур — в
[ENVIRONMENTS.md](docs/ENVIRONMENTS.md). Как открыть себе доступ администратора и пройти отбор
целиком руками — в
[LOCAL_TESTING.md](hh-analyst-backend/docs/LOCAL_TESTING.md).

Есть также короткие псевдонимы в `Makefile`:

```bash
make start-dev
```

## Структура репозитория

```
hh-analyst-checkup/
├── docs/                     бизнес-документация: продукт, процесс, глоссарий, контуры
├── hh-analyst-backend/       Java 25, Spring Boot 4, PostgreSQL, MinIO
├── hh-analyst-frontend/      React, TypeScript, Vite
├── docker-compose.dev.yml    dev-контур
├── docker-compose.yml        production-контур
└── Makefile                  псевдонимы для compose
```

Оба compose-файла самодостаточны — комбинировать их через `-f ... -f ...` не нужно.

## Тесты

Бэкенд:

```bash
cd hh-analyst-backend && ./mvnw verify
```

Фронтенд, включая e2e на Playwright:

```bash
cd hh-analyst-frontend && pnpm check && pnpm test:e2e
```

E2E-тесты живут в `hh-analyst-frontend/tests/e2e/`, подробности — в
[их README](hh-analyst-frontend/tests/e2e/README.md). Оба набора запускаются в CI на каждый
пул-реквест.
