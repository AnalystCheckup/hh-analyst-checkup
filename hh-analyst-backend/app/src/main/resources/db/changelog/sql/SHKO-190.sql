--liquibase formatted sql

--changeset SHKO-190:create-test-task-answer-tables
CREATE TABLE test_task_answer
(
    id                      BIGSERIAL PRIMARY KEY,
    test_task_assignment_id BIGINT      NOT NULL REFERENCES test_task_assignment (id) ON DELETE RESTRICT,
    score                   INTEGER,
    created_at              TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at              TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    CONSTRAINT uq_test_task_answer_assignment UNIQUE (test_task_assignment_id),
    CONSTRAINT chk_test_task_answer_score CHECK (score IS NULL OR score >= 0)
);

CREATE TABLE test_task_answer_selected_option
(
    test_task_answer_id   BIGINT NOT NULL REFERENCES test_task_answer (id) ON DELETE CASCADE,
    test_answer_option_id BIGINT NOT NULL REFERENCES test_answer_option (id) ON DELETE RESTRICT,

    CONSTRAINT pk_test_task_answer_selected_option PRIMARY KEY (test_task_answer_id, test_answer_option_id)
);

CREATE INDEX idx_test_task_answer_selected_option_option ON test_task_answer_selected_option (test_answer_option_id);

--rollback DROP TABLE test_task_answer_selected_option;
--rollback DROP TABLE test_task_answer;
