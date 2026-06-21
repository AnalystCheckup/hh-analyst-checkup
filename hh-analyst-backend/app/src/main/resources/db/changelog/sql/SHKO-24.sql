--liquibase formatted sql

--changeset garmax-5:SHKO-24-create-open-task-table
create table open_task (
    id bigserial primary key,
    title varchar(255) not null,
    short_description varchar(1000) not null,
    condition_text text not null,
    with_coding boolean not null,
    status varchar(50) not null,
    max_score integer not null,
    marking_scheme text not null,
    created_at timestamp with time zone not null default now(),
    updated_at timestamp with time zone not null default now(),
    published_at timestamp with time zone,
    archived_at timestamp with time zone
);

create index idx_open_task_created_at on open_task(created_at desc);
create index idx_open_task_status_created_at on open_task(status, created_at desc);

--rollback drop table open_task;
