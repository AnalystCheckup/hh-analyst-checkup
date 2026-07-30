--liquibase formatted sql

--changeset SHKO-160:add-password-change-required
ALTER TABLE account_user ADD COLUMN password_change_required BOOLEAN NOT NULL DEFAULT FALSE;

--rollback ALTER TABLE account_user DROP COLUMN password_change_required;
