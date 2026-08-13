# Локальная проверка

Как поднять контур на своей машине, открыть себе доступ администратора и пройти отбор целиком —
от рассылки приглашения до итогового результата.

Документ нужен потому, что автоматическими тестами покрыт только модуль `ai`
(см. [ARCHITECTURE.md](ARCHITECTURE.md#тесты)); остальное проверяется руками.

## Содержание

- [Подготовка](#подготовка)
- [Адреса и доступы](#адреса-и-доступы)
- [Первый вход администратора](#первый-вход-администратора)
- [Запуск отбора](#запуск-отбора)
- [Вход кандидата](#вход-кандидата)
- [Прохождение и проверка](#прохождение-и-проверка)
- [Полезные запросы к базе](#полезные-запросы-к-базе)
- [Частые затыки](#частые-затыки)

## Подготовка

Все команды выполняются из корня репозитория.

```bash
cp hh-analyst-backend/.env.example hh-analyst-backend/.env.dev
```

В `.env.dev` достаточно оставить значения из образца — для локальной работы они рабочие. Заполнить
имеет смысл `MAIL_PASSWORD` (если нужны настоящие письма) и `GROQ_API_KEY` / `MISTRAL_API_KEY`
(если нужна предварительная проверка через LLM). Без ключей приложение поднимется, а проверка
будет отвечать «сервис недоступен».

Поднять весь dev-контур:

```bash
docker compose -f docker-compose.dev.yml up -d --build
```

Только инфраструктуру, чтобы приложение запускать из IDE:

```bash
docker compose -f docker-compose.dev.yml up -d postgres minio
```

Во втором случае в `.env.dev` нужно заменить `POSTGRES_HOST=postgres` на `localhost`,
`POSTGRES_PORT` на `5433` и `MINIO_URL` на `http://localhost:9000` — из IDE контейнерные имена
не резолвятся.

Остановить:

```bash
docker compose -f docker-compose.dev.yml down
```

Данные переживают перезапуск: база и MinIO лежат в именованных томах. Чтобы начать с чистого
листа, нужен `down -v`.

## Адреса и доступы

| Сервис | Адрес | Доступ |
|---|---|---|
| Фронтенд | http://localhost:5173 | — |
| Бэкенд | http://localhost:8080 | — |
| Swagger UI | http://localhost:8080/swagger-ui.html | — |
| PostgreSQL | localhost:5433 | из `.env.dev`: `POSTGRES_USER` / `POSTGRES_PASSWORD` |
| pgAdmin | http://localhost:5050 | `admin@admin.ru` / `admin` |
| MinIO | http://localhost:9000 | из `.env.dev`: `MINIO_ROOT_USER` / `MINIO_ROOT_PASSWORD` |
| MinIO Console | http://localhost:9001 | те же |

Логин и пароль pgAdmin зашиты в `docker-compose.dev.yml`, остальные приходят из `.env.dev`.

## Первый вход администратора

В dev-профиле при каждом старте применяется `app/src/main/resources/db/seed/init-admins.sql`:

| Email | Роль | Статус |
|---|---|---|
| `admin1@test.ru` | `SUPER_ADMIN` | `COMPLETED` |
| `admin2@test.ru` | `ADMIN` | `COMPLETED` |

**Пароля у них нет**, а войти администратор может только паролем. Учётную запись с паролем создаёт
другой администратор — то есть без вмешательства в базу круг не размыкается. Поэтому первый пароль
проставляется руками.

Сгенерировать bcrypt-хеш (нужен `htpasswd` из `apache2-utils`):

```bash
htpasswd -bnBC 10 "" 'Password1' | tr -d ':\n'
```

Если `htpasswd` нет, подойдёт любой генератор bcrypt — Spring принимает варианты `$2a$`, `$2b$`
и `$2y$`.

Записать хеш:

```bash
docker compose -f docker-compose.dev.yml exec postgres psql -U school_analyst_user -d school_analyst -c "UPDATE account_user SET password = '<хеш>' WHERE email = 'admin1@test.ru';"
```

Войти и сохранить сессию:

```bash
curl -i -X POST http://localhost:8080/api/auth/admin/login -d "email=admin1@test.ru&password=Password1" -c cookies.txt
```

Успех — это `204 No Content` и cookie `JSESSIONID` в `cookies.txt`. Дальше все запросы идут
с `-b cookies.txt`.

Пароль должен быть от 8 до 64 символов, содержать заглавную букву, строчную и цифру, и состоять
только из латиницы и цифр — иначе его не примет `PATCH /api/profile/update`.

## Запуск отбора

Порядок обязателен: рассылка приглашений требует и активного отбора, и достаточного количества
опубликованных заданий.

**1. Задать настройки.** Пока отбор в статусе `SETUP`:

```bash
curl -X PATCH http://localhost:8080/api/settings -H "Content-Type: application/json" -b cookies.txt -d '{"deadline":"2026-12-31T23:59:00Z","countTasksWithCoding":1,"countTasksWithoutCoding":1,"countTasksForTest":2,"durationMinutesOfTest":30}'
```

Дедлайн должен быть в будущем, иначе `DeadlineExpiredException`.

**2. Создать и опубликовать задания.** Через Swagger UI это быстрее, чем curl: нужны
`POST /api/admin/openTasks` (минимум одно с `withCoding: true` и одно с `false`) и
`POST /api/admin/testTasks` (не меньше, чем `countTasksForTest`), затем `/publish` для каждого.

Заданий должно быть **не меньше**, чем указано в настройках, иначе первая же рассылка упадёт
с `CandidateTaskAssignmentConflictException`.

**3. Запустить отбор:**

```bash
curl -i -X POST http://localhost:8080/api/settings/startSelection -b cookies.txt
```

**4. Разослать приглашения:**

```bash
curl -X POST http://localhost:8080/api/magicLinks/send -H "Content-Type: application/json" -b cookies.txt -d '{"emails":["candidate1@test.ru"]}'
```

Один вызов делает три вещи: заводит кандидата, назначает ему задания и отправляет письмо.
Проверить назначение можно сразу, до всякой почты — см. [запросы к базе](#полезные-запросы-к-базе).

## Вход кандидата

Локально письмо, скорее всего, не дойдёт, но токен уже лежит в базе:

```bash
docker compose -f docker-compose.dev.yml exec postgres psql -U school_analyst_user -d school_analyst -c "SELECT email, token, token_expires_at FROM account_user WHERE role = 'CANDIDATE';"
```

Через браузер (обычный путь, фронтенд сам отправит токен на бэкенд):

```
http://localhost:5173/magic-link?token=<токен>
```

Через API:

```bash
curl -i -X POST "http://localhost:8080/api/auth/magicLink?token=<токен>" -c candidate.txt
```

Это **POST**, не GET. Успех — `204` и cookie сессии.

Дальше кандидат обязан завершить регистрацию: до этого ему доступны только `GET /api/profile`,
`POST /api/profile/complete`, `GET /api/universities` и `POST /logout`, всё остальное отдаёт
`403 Profile registration is not completed`.

```bash
curl -i -X POST http://localhost:8080/api/profile/complete -H "Content-Type: application/json" -b candidate.txt -d '{"firstName":"Иван","lastName":"Иванов","birthDate":"2000-01-01"}'
```

Имя и фамилию кандидат задаёт один раз — повторная смена даст `CandidateNameLockedException`.

## Прохождение и проверка

```bash
# что назначено
curl http://localhost:8080/api/tasks/assigned -b candidate.txt

# условие открытого задания
curl http://localhost:8080/api/tasks/assigned/openTasks/1 -b candidate.txt

# ответ на открытое задание (multipart)
curl -X POST http://localhost:8080/api/openTasksAnswers -b candidate.txt -F "assignmentId=1" -F "files=@solution.pdf"

# сдать всё: открытые ответы, тест и его проверку
curl -i -X PATCH http://localhost:8080/api/tasksAnswers/submit -b candidate.txt
```

Осторожно с тестом: `GET /api/tasks/assigned/test/{testId}` **запускает таймер**. Для проверки
автозавершения удобно выставить `durationMinutesOfTest: 1` и подождать — планировщик добивает
просроченные тесты раз в минуту.

Проверка администратором:

```bash
# предварительный разбор моделью (если заданы ключи площадок)
curl http://localhost:8080/api/admin/openTaskAiReviews/1 -b cookies.txt

# ручная оценка
curl -X POST http://localhost:8080/api/admin/openTaskReviews/1 -H "Content-Type: application/json" -b cookies.txt -d '{"score":8,"comment":"ок"}'

# итог отбора
curl -X POST http://localhost:8080/api/admin/candidates/2/completeReview -b cookies.txt
```

Точные поля запросов смотри в Swagger — здесь показан порядок вызовов, а не схемы.

## Полезные запросы к базе

Все через `docker compose -f docker-compose.dev.yml exec postgres psql -U school_analyst_user -d school_analyst -c "..."`.

```sql
-- настройки и статус отбора
SELECT * FROM setting;

-- кандидаты, их статусы и результат
SELECT id, email, role, status, selection_result, token_expires_at FROM account_user;

-- что назначено кандидату
SELECT * FROM candidate_task_assignment WHERE account_user_id = 2;
SELECT id, status, started_at, expires_at FROM test_assignment WHERE account_user_id = 2;

-- ответы и оценки
SELECT id, status, submitted_at FROM open_task_answer;
SELECT * FROM open_task_review;
SELECT * FROM open_task_ai_review;
```

Чтобы вернуть отбор в `SETUP` и снова править настройки:

```sql
UPDATE setting SET value = 'SETUP' WHERE key = 'SELECTION_STATUS';
```

## Частые затыки

**`403` на всех запросах после входа кандидатом.** Регистрация не завершена — сначала
`POST /api/profile/complete`.

**`401 Session expired` у кандидата.** Прошёл `token_expires_at`, статус стал `EXPIRED`. Помогает
новая рассылка приглашения (она перевыпустит токен) — но только если отбор `ACTIVE` и дедлайн
в будущем.

**Рассылка падает с конфликтом.** Опубликованных заданий меньше, чем требуют настройки. Сверь
`COUNT_TASKS_*` в `setting` с количеством заданий в статусе `PUBLISHED`.

**Настройки не меняются.** Отбор в статусе `ACTIVE` — в нём правится только текст приглашения.

**Изменил `APP_TASKS_*` в `.env.dev`, ничего не поменялось.** Так и должно быть: эти переменные
дают значения только при создании отсутствующих записей в таблице `setting`. Существующие
настройки правятся через `PATCH /api/settings` —
см. [CONFIGURATION.md](CONFIGURATION.md#настройки-отбора-два-уровня).

**Файл не скачивается по ссылке из ответа API.** Presigned-ссылка подписана хостом
`MINIO_PUBLIC_URL`. Если приложение запущено из IDE, а переменная осталась контейнерной, браузер
не разрешит адрес.

**Предварительная проверка отвечает «сервис недоступен».** Не заданы `GROQ_API_KEY` и
`MISTRAL_API_KEY` — площадки без ключа молча выпадают из каскада, и он остаётся пустым.
