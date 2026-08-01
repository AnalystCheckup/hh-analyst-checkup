--liquibase formatted sql

--changeset SHKO-196:create-university-table
CREATE TABLE university (
    id BIGSERIAL PRIMARY KEY,
    name VARCHAR(512) NOT NULL UNIQUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

--rollback DROP TABLE university;
