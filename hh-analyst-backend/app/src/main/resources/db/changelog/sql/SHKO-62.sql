--liquibase formatted sql

--changeset SHKO-62:create-test-review-table
create table test_review
(
    id                 bigserial primary key,
    test_assignment_id bigint                   not null unique references test_assignment (id) on delete restrict,
    score              integer                  not null,
    reviewed_at        timestamp with time zone not null default now()
);

--rollback drop table test_review;
