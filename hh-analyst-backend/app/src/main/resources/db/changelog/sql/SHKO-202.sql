--liquibase formatted sql

--changeset SHKO-202:add-not-submitted-selection-result

ALTER TABLE account_user DROP CONSTRAINT chk_account_user_selection_result;

ALTER TABLE account_user ADD CONSTRAINT chk_account_user_selection_result
        CHECK (selection_result IS NULL OR selection_result IN ('NOT_SUBMITTED', 'PENDING', 'PASS', 'REJECT'));

--rollback ALTER TABLE account_user
--rollback DROP CONSTRAINT chk_account_user_selection_result;

--rollback ALTER TABLE account_user
--rollback ADD CONSTRAINT chk_account_user_selection_result
--rollback CHECK (selection_result IS NULL OR selection_result IN ('PASS', 'REJECT', 'PENDING'));

