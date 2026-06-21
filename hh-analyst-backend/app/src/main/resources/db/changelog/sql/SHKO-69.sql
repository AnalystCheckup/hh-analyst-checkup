--liquibase formatted sql

--changeset SHKO-69:create-open-task-answer-table
CREATE TABLE open_task_answer (
    id              BIGSERIAL   PRIMARY KEY,
    open_task_id    BIGINT      NOT NULL REFERENCES open_task(id) ON DELETE RESTRICT,
    account_user_id BIGINT      NOT NULL REFERENCES account_user(id) ON DELETE RESTRICT,
    file_id         BIGINT      NOT NULL UNIQUE REFERENCES file(id) ON DELETE RESTRICT,
    status          VARCHAR(20) NOT NULL DEFAULT 'DRAFT' CHECK (status IN ('DRAFT', 'SUBMITTED')),
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    submitted_at    TIMESTAMPTZ
);

--rollback drop table open_task_answer;
