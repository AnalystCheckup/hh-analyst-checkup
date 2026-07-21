package ru.hh.school.analyst.task.dto.testTask;

import io.swagger.v3.oas.annotations.media.Schema;
import ru.hh.school.analyst.task.dto.testAnswerOption.TestAnswerOptionResponse;
import ru.hh.school.analyst.task.entity.TaskStatus;

import java.time.Instant;
import java.util.List;

public record TestTaskResponse(
    Long id,

    @Schema(description = "Формулировка вопроса", example = "")
    String title,

    @Schema(description = "Флаг для обозначения кол-ва правильных вопросов", example = "true")
    Boolean isMultiple,

    @Schema(description = "Кол-во баллов за правильный ответ на задание", example = "10")
    Integer score,

    @Schema(description = "Статус тестового задания", example = "DRAFT")
    TaskStatus status,

    @Schema(description = "Дата создания тестового задания", example = "2026-06-08T15:20:00Z")
    Instant createdAt,

    @Schema(description = "Дата обновления тестового задания", example = "2026-06-08T15:20:00Z")
    Instant updatedAt,

    @Schema(description = "Дата публикации тестового задания", example = "2026-06-08T15:30:00Z")
    Instant publishedAt,

    @Schema(description = "Дата архивации тестового задания", example = "2026-06-08T16:00:00Z")
    Instant archivedAt,

    @Schema(description = "Варианты ответа на вопрос")
    List<TestAnswerOptionResponse> answerOptions
) {
}
