--liquibase formatted sql

--changeset garmax-5:SHKO-66-create-open-task-review-table
create table open_task_review (
    id bigserial primary key,
    open_task_answer_id bigint not null unique references open_task_answer(id) on delete restrict,
    reviewer_id bigint not null references account_user(id) on delete restrict,
    score integer not null,
    comment text,
    reviewed_at timestamp with time zone not null default now(),
    created_at timestamp with time zone not null default now(),
    updated_at timestamp with time zone not null default now(),
    constraint chk_open_task_review_score_non_negative check (score >= 0),
    constraint uq_open_task_review_answer unique (open_task_answer_id)
);

create index idx_open_task_review_answer_id on open_task_review(open_task_answer_id);
create index idx_open_task_review_reviewer_id on open_task_review(reviewer_id);

--rollback drop table open_task_review;
