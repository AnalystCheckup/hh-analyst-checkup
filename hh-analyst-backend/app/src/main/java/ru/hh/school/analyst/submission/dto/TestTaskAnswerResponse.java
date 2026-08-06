package ru.hh.school.analyst.submission.dto;

import io.swagger.v3.oas.annotations.media.Schema;

import java.time.Instant;
import java.util.Set;

@Schema(description = "Сохраненный ответ на тестовое задание")
public record TestTaskAnswerResponse(

    @Schema(description = "Идентификатор ответа на задание")
    Long id,

    @Schema(description = "Идентификатор назначенного вопроса")
    Long testTaskAssignmentId,

    @Schema(description = "Выбранные варианты ответа")
    Set<Long> selectedOptionIds,

    @Schema(description = "Время добавления ответа", example = "2026-06-08T15:25:00Z")
    Instant createdAt,

    @Schema(description = "Время изменения ответа", example = "2026-06-08T15:25:00Z")
    Instant updatedAt
) {
}
