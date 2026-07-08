--liquibase formatted sql

--changeset SHKO-91:SHKO-91-drop-open-task-short-description
alter table open_task drop column short_description;

--rollback alter table open_task add column short_description varchar(1000) not null default '';
