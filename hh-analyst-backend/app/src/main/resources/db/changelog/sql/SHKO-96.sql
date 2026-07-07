--liquibase formatted sql

--changeset SHKO-96:add-pending-selection-result
ALTER TABLE account_user DROP CONSTRAINT chk_account_user_selection_result;
ALTER TABLE account_user ADD CONSTRAINT chk_account_user_selection_result CHECK (selection_result IS NULL OR selection_result IN ('PASS', 'REJECT', 'PENDING'));

UPDATE account_user SET selection_result = 'PENDING' WHERE selection_result IS NULL AND role = 'CANDIDATE';

--rollback UPDATE account_user SET selection_result = NULL WHERE selection_result = 'PENDING';
--rollback ALTER TABLE account_user DROP CONSTRAINT chk_account_user_selection_result;
--rollback ALTER TABLE account_user ADD CONSTRAINT chk_account_user_selection_result CHECK (selection_result IS NULL OR selection_result IN ('PASS', 'REJECT'));
