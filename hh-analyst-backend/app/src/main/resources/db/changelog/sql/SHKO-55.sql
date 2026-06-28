--liquibase formatted sql

--changeset SHKO-55:extend-file-entity-type-check
ALTER TABLE file DROP CONSTRAINT chk_file_entity_type;
ALTER TABLE file ADD CONSTRAINT chk_file_entity_type CHECK (entity_type IN ('TASK', 'SUBMISSION', 'CV'));

--rollback ALTER TABLE file DROP CONSTRAINT chk_file_entity_type;
--rollback ALTER TABLE file ADD CONSTRAINT chk_file_entity_type CHECK (entity_type IN ('TASK', 'SUBMISSION'));
