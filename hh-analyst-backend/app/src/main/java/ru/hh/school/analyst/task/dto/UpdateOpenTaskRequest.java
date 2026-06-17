package ru.hh.school.analyst.task.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import ru.hh.school.analyst.task.entity.OpenTaskKind;


@Schema(description = "Запрос на редактирование открытого задания")
public record UpdateOpenTaskRequest(

    @Schema(description = "Название задания", example = "Updated dataset analysis task")
    @NotBlank(message = "Task title is required")
    String title,

    @Schema(description = "Краткое описание задания", example = "Updated short description")
    @NotBlank(message = "Task short description is required")
    String shortDescription,

    @Schema(description = "Полное условие задания", example = "Updated task condition")
    @NotBlank(message = "Task condition is required")
    String conditionText,

    @Schema(description = "Тип открытого задания: с кодом или без кода", example = "NO_CODE")
    @NotNull(message = "Open task kind is required")
    OpenTaskKind openTaskKind,

    @Schema(description = "Максимальный балл за задание. Целое число от 1 до 100", example = "90")
    @NotNull(message = "Maximum score is required")
    @Min(value = 1, message = "Maximum score must be at least 1")
    @Max(value = 100, message = "Maximum score must not exceed 100")
    Integer maxScore,

    @Schema(description = "Схема оценивания задания в текстовом или Markdown-формате", example = "Analysis - 70 points; conclusions - 20 points")
    @NotBlank(message = "Marking scheme is required")
    String markingScheme
) {
}
