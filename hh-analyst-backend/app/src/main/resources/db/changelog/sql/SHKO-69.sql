--liquibase formatted sql

--changeset SHKO-69:create-open-task-answer-table
CREATE TABLE open_task_answer(
    id                           BIGSERIAL PRIMARY KEY,
    candidate_task_assignment_id BIGINT      NOT NULL REFERENCES candidate_task_assignment(id) ON DELETE RESTRICT,
--     file_id                      BIGINT      NOT NULL UNIQUE REFERENCES file (id) ON DELETE RESTRICT,
    status                       VARCHAR(20) NOT NULL DEFAULT 'DRAFT',
    created_at                   TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at                   TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    submitted_at                 TIMESTAMPTZ,

    CONSTRAINT uq_open_task_answer_assignment UNIQUE (candidate_task_assignment_id),
    CONSTRAINT chk_open_task_answer_status CHECK (status IN ('DRAFT', 'SUBMITTED', 'DELETED'))
);

--rollback drop table open_task_answer;
