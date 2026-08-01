--liquibase formatted sql

--changeset SHKO-196:create-university-table
CREATE TABLE university (
    id BIGSERIAL PRIMARY KEY,
    name VARCHAR(512) NOT NULL UNIQUE
);

--rollback DROP TABLE university;

--changeset SHKO-196:add-university-id-to-account-user
ALTER TABLE account_user ADD COLUMN university_id BIGINT REFERENCES university(id);

--rollback ALTER TABLE account_user DROP COLUMN university_id;

--changeset SHKO-196:drop-university-text-column
ALTER TABLE account_user DROP COLUMN university;

--rollback ALTER TABLE account_user ADD COLUMN university VARCHAR(255);
