--liquibase formatted sql

--changeset garmax-5:SHKO-24-create-task-table
create table task (
    id bigserial primary key,
    title varchar(255) not null,
    short_description varchar(1000) not null,
    condition_text text not null,
    type varchar(50) not null,
    open_task_kind varchar(50),
    status varchar(50) not null,
    max_score integer not null,
    marking_scheme text not null,
    created_at timestamp with time zone not null default now(),
    updated_at timestamp with time zone not null default now(),
    published_at timestamp with time zone,
    archived_at timestamp with time zone
);

create index idx_task_created_at on task(created_at desc);
create index idx_task_status_created_at on task(status, created_at desc);

--rollback drop table task;
