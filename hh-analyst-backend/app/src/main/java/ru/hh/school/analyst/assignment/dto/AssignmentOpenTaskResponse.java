package ru.hh.school.analyst.assignment.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import ru.hh.school.analyst.task.dto.openTask.CandidateOpenTaskResponse;


public record AssignmentOpenTaskResponse(
    @Schema(description = "Идентификатор назначения", example = "67")
    Long assignmentId,

    @Schema(description = "Описание открытого задания")
    CandidateOpenTaskResponse openTaskResponse
) {
}
