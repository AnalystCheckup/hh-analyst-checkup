--liquibase formatted sql

--changeset SHKO-71:create-candidate-task-assignment-table
CREATE TABLE candidate_task_assignment (
    id              BIGSERIAL   PRIMARY KEY,
    account_user_id BIGINT      NOT NULL REFERENCES account_user(id) ON DELETE RESTRICT,
    open_task_id    BIGINT      NOT NULL REFERENCES open_task(id) ON DELETE RESTRICT,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT uq_candidate_task UNIQUE (account_user_id, open_task_id)
);

CREATE INDEX idx_candidate_task_user ON candidate_task_assignment (account_user_id);
CREATE INDEX idx_candidate_task_task ON candidate_task_assignment (open_task_id);

--rollback DROP TABLE candidate_task_assignment;
