--liquibase formatted sql

--changeset SHKO-87:setting-table
CREATE TABLE setting (
    key VARCHAR(100) PRIMARY KEY,
    value TEXT NOT NULL
);
--rollback DROP TABLE setting;
