# hh-analyst-backend

Бэкенд системы отбора в Школу аналитиков hh.ru: банк заданий, назначение работ кандидатам, приём
ответов, проверка и итоговое решение по кандидату.

Продукт и бизнес-процесс описаны в [корневой документации](../docs/); здесь — только бэкенд.

## Документация

| Документ | О чём |
|---|---|
| [ARCHITECTURE.md](docs/ARCHITECTURE.md) | модули, связи между ними, события, фоновые процессы, транзакции |
| [DOMAIN_MODEL.md](docs/DOMAIN_MODEL.md) | сущности, схема базы, правила переходов состояний, миграции |
| [API.md](docs/API.md) | карта HTTP-эндпоинтов и типовые сценарии вызовов |
| [SECURITY.md](docs/SECURITY.md) | magic link, пароль администратора, роли, фильтры, CORS |
| [CONFIGURATION.md](docs/CONFIGURATION.md) | профили, переменные окружения, два уровня настроек отбора |
| [STORAGE.md](docs/STORAGE.md) | файлы: MinIO, проверка типов, извлечение текста |
| [LOCAL_TESTING.md](docs/LOCAL_TESTING.md) | как поднять контур и пройти отбор целиком руками |
| [AI_MODULE.md](docs/AI_MODULE.md) | предварительная проверка открытых заданий через LLM: все файлы и принятые решения |
| [AI_REVIEW_API.md](docs/AI_REVIEW_API.md) | **для фронтенда**: методы предварительной проверки, поля ответа, коды отказа |

Новую документацию класть в `docs/` и добавлять сюда строкой.

## Быстрый старт

Требуется Docker. Все команды — из корня репозитория, compose-файлы лежат там.

```bash
cp hh-analyst-backend/.env.example hh-analyst-backend/.env.dev
```

### Всё в контейнерах

```bash
docker compose -f docker-compose.dev.yml up -d --build app postgres minio
```

### Приложение локально, инфраструктура в контейнерах

```bash
docker compose -f docker-compose.dev.yml up -d postgres minio
cd hh-analyst-backend
./mvnw spring-boot:run -pl app -Dspring-boot.run.profiles=dev
```

Во втором случае в `.env.dev` нужно указать `POSTGRES_HOST=localhost`, `POSTGRES_PORT=5433` и
`MINIO_URL=http://localhost:9000` — контейнерные имена из IDE не резолвятся.

После запуска:

- API — http://localhost:8080
- Swagger UI — http://localhost:8080/swagger-ui.html

Первый вход администратора требует ручной установки пароля в базе — как именно, описано
в [LOCAL_TESTING.md](docs/LOCAL_TESTING.md#первый-вход-администратора).

## Сборка и тесты

```bash
./mvnw verify
```

То же запускается в CI на каждый пул-реквест (`.github/workflows/backend-ci.yml`). Покрытие
неравномерное: подробно покрыт модуль `ai`, остальное проверяется вручную —
см. [ARCHITECTURE.md](docs/ARCHITECTURE.md#тесты).

## Стек

- **Java 25** — LTS-версия языка.
- **Spring Boot 4.0.x** — каркас приложения.
- **Spring Web** — REST API и работа с JSON.
- **Spring Security** — аутентификация, авторизация, защита эндпоинтов. Вход по одноразовым
  ссылкам построен на модуле One-Time Token.
- **Spring Data JPA + Hibernate** — доступ к данным.
- **PostgreSQL** — реляционная СУБД.
- **Liquibase** — миграции схемы.
- **Spring Scheduler** — фоновые задачи: дедлайны, автосдача, завершение просроченных тестов.
- **Spring Mail** — письма по SMTP.
- **MinIO** — S3-совместимое объектное хранилище для файлов.
- **Apache Tika** — определение типа файла по содержимому.
- **Apache PDFBox, Apache POI** — извлечение текста из PDF и XLSX.
- **JUnit 5 + Mockito** — тестирование.
- **Testcontainers** — интеграционные тесты.
- **OpenAPI 3 (Swagger)** — интерактивная документация API.
- **Maven** — сборка, запускается через wrapper `./mvnw`.

## Структура

```
hh-analyst-backend/
├── app/
│   ├── src/main/java/ru/hh/school/analyst/   код приложения
│   ├── src/main/resources/                   application.yml, ai-config.yml, миграции, шаблоны писем
│   ├── src/test/java/                        тесты
│   └── Dockerfile                            цели development и production
├── docs/                                     документация
├── .env.example                              образец переменных окружения
└── pom.xml
```

Пакеты внутри `ru.hh.school.analyst` делятся по предметным областям (`task`, `assignment`,
`submission`, `review`, `candidate`, `setting`, `storage`, `mail`, `ai`), а не по слоям — разбор
в [ARCHITECTURE.md](docs/ARCHITECTURE.md#модули).

## Конфигурация

Настройки живут в `app/src/main/resources` (`application.yml`, профильные файлы, `ai-config.yml`),
секреты и адреса — в `.env.dev` / `.env.prod`, которые в репозиторий не попадают. Подробности и
полный список переменных — в [CONFIGURATION.md](docs/CONFIGURATION.md).

Своего nginx у бэкенда нет: в production он поднимается из контейнера фронтенда, конфигурация —
`hh-analyst-frontend/deploy/nginx/default.conf`.
