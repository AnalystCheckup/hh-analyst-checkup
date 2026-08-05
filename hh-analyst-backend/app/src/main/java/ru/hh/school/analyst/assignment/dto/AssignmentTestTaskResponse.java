package ru.hh.school.analyst.assignment.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import ru.hh.school.analyst.task.dto.testTask.TestTaskForCandidateResponse;

import java.util.Set;

public record AssignmentTestTaskResponse(
    @Schema(description = "Идентификатор назначенного тестового задания", example = "2")
    Long id,

    @Schema(description = "Тестовое задание")
    TestTaskForCandidateResponse testTask,

    @Schema(description = "Ранее выбранные варианты ответа")
    Set<Long> selectedOptionIds
) {
}
