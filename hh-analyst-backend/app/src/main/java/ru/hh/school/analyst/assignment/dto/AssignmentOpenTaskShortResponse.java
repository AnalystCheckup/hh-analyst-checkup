package ru.hh.school.analyst.assignment.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import ru.hh.school.analyst.task.dto.openTask.CandidateOpenTaskShortResponse;

public record AssignmentOpenTaskShortResponse(
    @Schema(description = "Идентификатор назначения", example = "67")
    Long assignmentId,

    @Schema(description = "Информация об открытом задании для кандидата")
    CandidateOpenTaskShortResponse openTaskResponse
) {
}
