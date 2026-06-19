# Тестовые пользователи для hh-analyst

## Админы (ADMIN)

Создано 5 тестовых пользователей с ролью ADMIN:

| Email          | Имя             | Токен для Magic Link |
| -------------- | --------------- | -------------------- |
| admin1@test.ru | Админ Первый    | test_token_9         |
| admin2@test.ru | Админ Второй    | test_token_10        |
| admin3@test.ru | Админ Третий    | test_token_11        |
| admin4@test.ru | Админ Четвертый | test_token_12        |
| admin5@test.ru | Админ Пятый     | test_token_13        |

## Кандидаты (CANDIDATE) — для тестирования регистрации

Создано 5 тестовых кандидатов со статусом INVITED (без имени и фамилии):

| Email              | Токен для Magic Link | Статус после теста         |
| ------------------ | -------------------- | -------------------------- |
| candidate1@test.ru | candidate_token_14   | COMPLETED (Иван Иванов) ✅ |
| candidate2@test.ru | candidate_token_15   | INVITED (готов к тесту)    |
| candidate3@test.ru | candidate_token_16   | INVITED (готов к тесту)    |
| candidate4@test.ru | candidate_token_17   | INVITED (готов к тесту)    |
| candidate5@test.ru | candidate_token_18   | INVITED (готов к тесту)    |

> **Примечание:** `candidate1@test.ru` уже прошёл регистрацию в ходе тестирования (имя: Иван, фамилия: Иванов).

## Как авторизоваться через Magic Link

### Вариант 1: Через API (если уже есть доступ админа)

```bash
curl -X POST http://localhost:8080/api/magicLinks/send \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <ваш_токен>" \
  -d '{"emails": ["admin1@test.ru"]}'
```

### Вариант 2: Прямой вход по токену

Токены уже созданы в базе данных. Для входа используйте URL:

```
http://localhost:8080/api/auth/magicLink?token=test_token_9
```

Или через frontend (если есть форма ввода токена).

## Тестирование потока регистрации кандидата

### Полный сценарий:

1. **Кандидат получает Magic Link** (токен уже создан в БД)

2. **Переход по ссылке на фронтенд** — авторизация через токен:

   - Токен отправляется на `/api/auth/magicLink`
   - При успехе сессия создаётся, редирект на страницу регистрации

3. **Страница регистрации** (`/auth/register`) — кандидат заполняет:

   - Фамилия
   - Имя
   - (Пароль не требуется для CANDIDATE)

4. **API запрос** на завершение регистрации:

   ```bash
   curl -X POST http://localhost:8080/api/profile/complete \
     -H "Content-Type: application/json" \
     -d '{"firstName": "Иван", "lastName": "Иванов"}' \
     -b cookies.txt
   ```

5. **Статус меняется на COMPLETED**, редирект в профиль

### Быстрый тест через API:

```bash
# 1. Авторизация по токену (сохраняем cookies)
curl -v -X POST http://localhost:8080/api/auth/magicLink \
  -H "Content-Type: application/x-www-form-urlencoded" \
  -d "token=candidate_token_14" \
  -c cookies.txt

# 2. Завершение регистрации (имя + фамилия)
curl -v -X POST http://localhost:8080/api/profile/complete \
  -H "Content-Type: application/json" \
  -d '{"firstName": "Иван", "lastName": "Иванов"}' \
  -b cookies.txt

# 3. Проверка профиля (должен вернуть данные пользователя)
curl -v http://localhost:8080/api/users/me \
  -b cookies.txt
```

### Тест через браузер:

1. **Откройте Magic Link** (токен передаётся в URL):

   ```
   http://localhost:5173/magic-link?token=candidate_token_15
   ```

2. **Автоматическая авторизация** — страница покажет лоадер и:

   - При успехе: редирект на страницу регистрации `/`
   - При ошибке: редирект на `/401`

3. **Заполните форму регистрации**:

   - Фамилия
   - Имя

4. **Нажмите "Зарегистрироваться"**

5. **Проверьте профиль** (редирект на `/profile`)

## Проверка связи Frontend ↔ Backend

Frontend настроен на API: `http://localhost:8080/api`

CORS настроен в `SecurityConfig` с разрешённым origin: `http://localhost:5173`

Проверка работы:

```bash
# Frontend доступен
curl -I http://localhost:5173/  # Должен вернуть 200

# Backend требует авторизацию (это нормально)
curl -I http://localhost:8080/api/admin/tasks  # Должен вернуть 401
```

## Доступ к сервисам

| Сервис        | URL                                   | Логин/Пароль                   |
| ------------- | ------------------------------------- | ------------------------------ |
| Frontend      | http://localhost:5173                 | —                              |
| Backend API   | http://localhost:8080/api             | —                              |
| Swagger UI    | http://localhost:8080/swagger-ui.html | —                              |
| PostgreSQL    | localhost:5433                        | school_analyst_user / changeme |
| pgAdmin       | http://localhost:5050                 | admin@admin.ru / admin         |
| MinIO         | http://localhost:9000                 | minioadmin / changeme          |
| MinIO Console | http://localhost:9001                 | minioadmin / changeme          |

## Docker Compose

Для перезапуска сервисов:

```bash
docker-compose -f docker-compose.dev.yml down
docker-compose -f docker-compose.dev.yml up -d
```

## Примечания

- Токены действительны 24 часа
- Статус пользователей: INVITED (можно завершить регистрацию через профиль)
- Для работы Magic Link используется Spring Security OTT (One-Time Token)
