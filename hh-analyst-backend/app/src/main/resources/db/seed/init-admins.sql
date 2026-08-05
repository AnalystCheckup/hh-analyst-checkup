-- Инициализация тестовых пользователей с ролью ADMIN
-- Скрипт выполняется при первом запуске PostgreSQL

INSERT INTO account_user (email, first_name, last_name, role, status)
VALUES
    ('admin1@test.ru', 'Admin', 'First', 'SUPER_ADMIN', 'COMPLETED'),
    ('admin2@test.ru', 'Admin', 'Second', 'ADMIN', 'COMPLETED')
ON CONFLICT (email) DO UPDATE
    SET role = EXCLUDED.role,
        status = EXCLUDED.status;
