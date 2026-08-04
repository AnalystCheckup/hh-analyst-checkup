--liquibase formatted sql

--changeset GigaGitCoder:SHKO-189-allow-ai-review-history
-- Перегенерация вердикта по кнопке: администратор может решить, что прежняя оценка была удачнее,
-- поэтому прошлые вердикты остаются в базе, а не затираются новым.
--
-- Уникальность по ответу снимается, вместо неё индекс для выборки последнего вердикта.
alter table open_task_ai_review drop constraint open_task_ai_review_open_task_answer_id_key;

create index idx_open_task_ai_review_answer_created
    on open_task_ai_review(open_task_answer_id, created_at desc);

--rollback drop index idx_open_task_ai_review_answer_created;
--rollback alter table open_task_ai_review add constraint open_task_ai_review_open_task_answer_id_key unique (open_task_answer_id);
