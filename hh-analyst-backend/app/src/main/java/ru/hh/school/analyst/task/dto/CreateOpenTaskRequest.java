package ru.hh.school.analyst.task.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

@Schema(description = "Запрос на создание открытого задания")
public record CreateOpenTaskRequest(

    @Schema(description = "Название открытого задания", example = "Dataset analysis task")
    @NotBlank(message = "Open task title is required")
    String title,

    @Schema(description = "Краткое описание открытого задания для отображения в списке", example = "Analyze the dataset and prepare conclusions")
    @NotBlank(message = "Open task short description is required")
    String shortDescription,

    @Schema(description = "Полное условие открытого задания", example = "Download the dataset, analyze the data, and upload the result file")
    @NotBlank(message = "Open task condition is required")
    String conditionText,

    @Schema(description = "Признак открытого задания с кодом", example = "true")
    @NotNull(message = "Coding flag is required")
    Boolean withCoding,

    @Schema(description = "Максимальный балл за открытое задание. Целое число от 1 до 100", example = "100")
    @NotNull(message = "Maximum score is required")
    @Min(value = 1, message = "Maximum score must be at least 1")
    @Max(value = 100, message = "Maximum score must not exceed 100")
    Integer maxScore,

    @Schema(description = "Схема оценивания открытого задания в текстовом или Markdown-формате", example = "Correct analysis - 60 points; formatting - 20 points; conclusions - 20 points")
    @NotBlank(message = "Marking scheme is required")
    String markingScheme
) {
}
