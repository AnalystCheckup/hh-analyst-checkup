--liquibase formatted sql

--changeset SHKO-85:create-test-assignment
CREATE TABLE test_assignment
(
    id               BIGSERIAL PRIMARY KEY,
    account_user_id  BIGINT      NOT NULL REFERENCES account_user (id) ON DELETE RESTRICT,
    status           VARCHAR(32) NOT NULL DEFAULT 'ASSIGNED',
    duration_minutes INTEGER     NOT NULL,
    started_at       TIMESTAMP,
    expires_at       TIMESTAMP,
    created_at       TIMESTAMP   NOT NULL DEFAULT now(),

    CONSTRAINT chk_test_assignment_status
        CHECK (status IN ('ASSIGNED', 'IN_PROGRESS', 'FINISHED'))
);

CREATE INDEX idx_test_assignment_account_user_id ON test_assignment (account_user_id);
CREATE INDEX idx_test_assignment_expires_at ON test_assignment (expires_at);

CREATE UNIQUE INDEX uq_test_assignment_active_user
    ON test_assignment (account_user_id)
    WHERE status IN ('ASSIGNED', 'IN_PROGRESS');

--rollback DROP TABLE test_assignment;

--changeset SHKO-85:create-test-assignment-task
CREATE TABLE test_task_assignment
(
    id                 BIGSERIAL PRIMARY KEY,
    test_assignment_id BIGINT    NOT NULL REFERENCES test_assignment (id) ON DELETE CASCADE,
    test_task_id       BIGINT    NOT NULL REFERENCES test_task (id) ON DELETE RESTRICT,
    created_at         TIMESTAMP NOT NULL DEFAULT now(),

    CONSTRAINT uq_tta_assignment_task UNIQUE (test_assignment_id, test_task_id)
);

CREATE INDEX idx_tta_test_assignment_id ON test_task_assignment (test_assignment_id);
CREATE INDEX idx_tta_test_task_id ON test_task_assignment (test_task_id);

--rollback DROP TABLE test_task_assignment;
