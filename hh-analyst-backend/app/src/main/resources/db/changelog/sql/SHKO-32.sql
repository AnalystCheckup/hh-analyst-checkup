CREATE TABLE task_file (
    id BIGSERIAL PRIMARY KEY,
    entity_type VARCHAR(50) NOT NULL,
    entity_id BIGINT NOT NULL,
    uploaded_by BIGINT NOT NULL REFERENCES users (id),
    storage_key VARCHAR(255) NOT NULL UNIQUE,
    original_name VARCHAR(255) NOT NULL,
    content_type VARCHAR(100) NOT NULL,
    size_bytes BIGINT NOT NULL,
    uploaded_at TIMESTAMPTZ NOT NULL,
    CONSTRAINT chk_task_file_entity_type CHECK (entity_type IN ('CONDITION', 'SUBMISSION'))
);

CREATE INDEX idx_task_file_entity ON task_file (entity_type, entity_id);
