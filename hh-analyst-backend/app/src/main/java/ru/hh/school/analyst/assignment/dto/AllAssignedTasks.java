package ru.hh.school.analyst.assignment.dto;

import io.swagger.v3.oas.annotations.media.Schema;

import java.util.List;

public record AllAssignedTasks(
    @Schema(description = "Список назначенных открытых заданий")
    List<AssignmentOpenTaskShortResponse> openTaskResponse,

    @Schema(description = "Список назначенных тестов")
    List<AssignmentTestShortResponse> testResponse
) {
}
