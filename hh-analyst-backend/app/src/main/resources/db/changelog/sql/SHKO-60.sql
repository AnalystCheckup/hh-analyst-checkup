--liquibase formatted sql

--changeset SHKO-60:update-test-answer-option-index
drop index uq_test_answer_text;

create unique index uq_test_answer_text
    on test_answer_option (test_task_id, lower(trim(text)))
    where deleted_at is null;

--rollback DROP INDEX uq_test_answer_text;
