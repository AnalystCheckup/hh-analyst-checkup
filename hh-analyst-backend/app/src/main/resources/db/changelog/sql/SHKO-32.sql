--liquibase formatted sql

--changeset SHKO-32:create-file-table
CREATE TABLE file (
    id BIGSERIAL PRIMARY KEY,
    entity_type VARCHAR(50) NOT NULL,
    entity_id BIGINT NOT NULL,
    uploaded_by BIGINT NOT NULL REFERENCES account_user (id),
    storage_key VARCHAR(255) NOT NULL UNIQUE,
    original_name VARCHAR(255) NOT NULL,
    content_type VARCHAR(100) NOT NULL,
    size_bytes BIGINT NOT NULL,
    uploaded_at TIMESTAMPTZ NOT NULL,
    CONSTRAINT chk_file_entity_type CHECK (entity_type IN ('TASK', 'SUBMISSION'))
);

--rollback drop table file;

--changeset SHKO-32:create-file-entity-index
CREATE INDEX idx_file_entity ON file (entity_type, entity_id);

--rollback drop index idx_file_entity;
