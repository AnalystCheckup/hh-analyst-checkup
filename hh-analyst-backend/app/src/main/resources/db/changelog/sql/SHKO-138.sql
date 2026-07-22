--liquibase formatted sql

--changeset SHKO-138:add-birth-date-and-university
ALTER TABLE account_user ADD COLUMN birth_date DATE;
ALTER TABLE account_user ADD COLUMN university VARCHAR(255);

--rollback ALTER TABLE account_user DROP COLUMN university;
--rollback ALTER TABLE account_user DROP COLUMN birth_date;
