package ru.hh.school.analyst.submission.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;

import java.util.Set;

@Schema(description = "Запрос на сохранение ответа на тестовое задание")
public record TestTaskAnswerRequest(

    @Schema(description = "Идентификатор назначенного вопроса", example = "15")
    @NotNull(message = "Test task assignment id is required")
    Long testTaskAssignmentId,

    @Schema(description = "Идентификаторы выбранных вариантов ответа", example = "[2, 4]")
    @NotEmpty(message = "At least one answer option must be selected")
    Set<@NotNull Long> selectedOptionIds
) {
}
