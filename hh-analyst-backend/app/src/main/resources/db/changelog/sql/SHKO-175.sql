--liquibase formatted sql

--changeset SHKO-175:add-middle-name
ALTER TABLE account_user ADD COLUMN middle_name VARCHAR(255);

--rollback ALTER TABLE account_user DROP COLUMN middle_name;
