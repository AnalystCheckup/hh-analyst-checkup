-- Инициализация тестовых пользователей с ролью ADMIN
-- Скрипт выполняется при первом запуске PostgreSQL

INSERT INTO account_user (email, first_name, last_name, role, status)
VALUES
    ('admin1@test.ru', 'Админ', 'Первый', 'ADMIN', 'INVITED'),
    ('admin2@test.ru', 'Админ', 'Второй', 'ADMIN', 'INVITED'),
    ('admin3@test.ru', 'Админ', 'Третий', 'ADMIN', 'INVITED'),
    ('admin4@test.ru', 'Админ', 'Четвертый', 'ADMIN', 'INVITED'),
    ('admin5@test.ru', 'Админ', 'Пятый', 'ADMIN', 'INVITED')
ON CONFLICT (email) DO UPDATE
    SET role = EXCLUDED.role,
        status = EXCLUDED.status;
