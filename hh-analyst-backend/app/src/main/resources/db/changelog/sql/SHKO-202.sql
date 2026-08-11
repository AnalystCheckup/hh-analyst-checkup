--liquibase formatted sql

--changeset SHKO-202:add-not-submitted-selection-result

ALTER TABLE account_user DROP CONSTRAINT chk_account_user_selection_result;

ALTER TABLE account_user ADD CONSTRAINT chk_account_user_selection_result
    CHECK (selection_result IS NULL OR selection_result IN (
                                                            'NOT_SUBMITTED',
                                                            'PENDING',
                                                            'PASS',
                                                            'REJECT'
                                                           )
        );

UPDATE account_user candidate
SET selection_result = 'NOT_SUBMITTED'
WHERE candidate.role = 'CANDIDATE'
  AND candidate.selection_result = 'PENDING'
  AND NOT EXISTS (
    SELECT 1
    FROM open_task_answer answer
             JOIN candidate_task_assignment assignment
                  ON assignment.id = answer.candidate_task_assignment_id
    WHERE assignment.account_user_id = candidate.id
      AND answer.status = 'SUBMITTED'
)
  AND NOT EXISTS (
    SELECT 1
    FROM test_assignment test
    WHERE test.account_user_id = candidate.id
      AND test.status = 'FINISHED'
);

--rollback UPDATE account_user
--rollback SET selection_result = 'PENDING'
--rollback WHERE role = 'CANDIDATE'
--rollback   AND selection_result = 'NOT_SUBMITTED';

--rollback ALTER TABLE account_user
--rollback DROP CONSTRAINT chk_account_user_selection_result;

--rollback ALTER TABLE account_user
--rollback ADD CONSTRAINT chk_account_user_selection_result
--rollback CHECK (selection_result IS NULL OR selection_result IN ('PASS', 'REJECT', 'PENDING'));
