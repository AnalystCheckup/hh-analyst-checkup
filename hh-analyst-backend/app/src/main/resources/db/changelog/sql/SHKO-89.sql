--liquibase formatted sql

--changeset SHKO-89:create-test-task-table
create table test_task (
    id bigserial primary key,
    title varchar(255) not null,
    status varchar(50) not null,
    is_multiple boolean not null default true,
    score integer not null check (score > 0),
    created_at timestamp with time zone not null default now(),
    updated_at timestamp with time zone not null default now(),
    published_at timestamp with time zone,
    archived_at timestamp with time zone,

    constraint chk_test_task_status check (status in ('DRAFT', 'PUBLISHED', 'ARCHIVED'))
);

create unique index uq_test_task_title
    on test_task (title)
    where status = 'PUBLISHED';

--rollback DROP TABLE test_task;

--changeset SHKO-89:create-test-answer-option-table
create table test_answer_option (
    id bigserial primary key,
    test_task_id bigint not null references test_task(id) on delete restrict,
    text text not null,
    is_correct boolean not null,
    created_at timestamp with time zone not null default now(),
    updated_at timestamp with time zone not null default now(),
    deleted_at timestamp with time zone
);

create unique index uq_test_answer_text
    on test_answer_option (test_task_id, text)
    where deleted_at is NULL;

create index idx_answer_option_task on test_answer_option(test_task_id);

--rollback DROP TABLE test_answer_option;
