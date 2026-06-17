package ru.hh.school.analyst.task.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import ru.hh.school.analyst.task.entity.OpenTaskKind;


@Schema(description = "Запрос на создание открытого задания")
public record CreateOpenTaskRequest(

    @Schema(description = "Название задания", example = "Dataset analysis task")
    @NotBlank(message = "Task title is required")
    String title,

    @Schema(description = "Краткое описание задания для отображения в списке", example = "Analyze the dataset and prepare conclusions")
    @NotBlank(message = "Task short description is required")
    String shortDescription,

    @Schema(description = "Полное условие открытого задания", example = "Download the dataset, analyze the data, and upload the result file")
    @NotBlank(message = "Task condition is required")
    String conditionText,

    @Schema(description = "Тип открытого задания: с кодом или без кода", example = "CODE")
    @NotNull(message = "Open task kind is required")
    OpenTaskKind openTaskKind,

    @Schema(description = "Максимальный балл за задание. Целое число от 1 до 100", example = "100")
    @NotNull(message = "Maximum score is required")
    @Min(value = 1, message = "Maximum score must be at least 1")
    @Max(value = 100, message = "Maximum score must not exceed 100")
    Integer maxScore,

    @Schema(description = "Схема оценивания задания в текстовом или Markdown-формате", example = "Correct analysis - 60 points; formatting - 20 points; conclusions - 20 points")
    @NotBlank(message = "Marking scheme is required")
    String markingScheme
) {
}
