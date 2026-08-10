--liquibase formatted sql

--changeset GigaGitCoder:SHKO-189-create-open-task-ai-review-table
-- Результаты предварительной проверки ответов моделью.
--
-- Уникальности по ответу нет намеренно: проверку можно перезапустить по кнопке, а прежние
-- вердикты остаются — администратор может решить, что предыдущая оценка была удачнее.
-- Актуальным считается самый свежий по created_at.
create table open_task_ai_review (
    id bigserial primary key,
    -- restrict, как у open_task_review: вердикты нужны для сверки машинных оценок с
    -- человеческими, и терять их вместе с ответом не стоит.
    open_task_answer_id bigint not null references open_task_answer(id) on delete restrict,

    verdict varchar(16) not null,
    confidence varchar(16) not null,
    suggested_score integer,
    -- Шкала задания на момент проверки: максимальный балл могут изменить позже,
    -- и без неё сохранённый балл станет неистолкуемым.
    max_score integer,
    summary text,
    -- Разбор по критериям и флаги хранятся как json: искать по отдельному критерию не требуется,
    -- а состав схемы оценивания у каждого задания свой, под таблицу его не подвести.
    criteria jsonb not null,
    flags jsonb not null default '[]'::jsonb,

    -- Обстоятельства получения вердикта. Каскад мог переключиться на другую модель с другой
    -- строгостью суждения. Без этих полей расхождение между вердиктами по соседним ответам
    -- объяснить будет нечем, и накопленную статистику нельзя будет разделить по моделям.
    provider varchar(64) not null,
    model varchar(128) not null,
    prompt_version varchar(16) not null,
    -- Блоки, не поместившиеся в бюджет: если модель не видела половину ответа, это должно быть
    -- видно проверяющему, а не выясняться постфактум.
    truncated_labels jsonb not null default '[]'::jsonb,

    input_tokens integer,
    output_tokens integer,
    latency_ms bigint,
    attempts integer,

    created_at timestamp with time zone not null default now()
);

-- Выборка актуального вердикта и истории по ответу.
create index idx_open_task_ai_review_answer_created
    on open_task_ai_review(open_task_answer_id, created_at desc);
create index idx_open_task_ai_review_created_at on open_task_ai_review(created_at desc);
-- Для сверки машинных оценок с человеческими по накопленным данным.
create index idx_open_task_ai_review_provider_model on open_task_ai_review(provider, model, prompt_version);

--rollback drop table open_task_ai_review;
