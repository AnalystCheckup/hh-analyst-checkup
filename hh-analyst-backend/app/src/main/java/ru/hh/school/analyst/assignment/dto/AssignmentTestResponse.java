package ru.hh.school.analyst.assignment.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import ru.hh.school.analyst.assignment.entity.TestAssignmentStatus;

import java.time.Instant;
import java.util.List;

public record AssignmentTestResponse(
    @Schema(description = "Идентификатор назначения теста", example = "67")
    Long id,

    @Schema(description = "Время на прохождение теста в минутах", example = "20")
    Integer durationMinutesOfTest,

    @Schema(description = "Статус прохождения теста", example = "IN_PROGRESS")
    TestAssignmentStatus status,

    @Schema(description = "Время начала прохождения", example = "2026-08-31T21:00:00Z")
    Instant startedAt,

    @Schema(description = "Время завершения теста", example = "2026-08-31T21:00:00Z")
    Instant expiresAt,

    @Schema(description = "Список вопросов теста")
    List<AssignmentTestTaskResponse> tasks
) {
}
