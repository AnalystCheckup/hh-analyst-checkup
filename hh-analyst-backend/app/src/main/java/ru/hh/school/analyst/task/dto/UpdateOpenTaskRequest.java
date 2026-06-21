package ru.hh.school.analyst.task.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

@Schema(description = "Запрос на редактирование открытого задания")
public record UpdateOpenTaskRequest(

    @Schema(description = "Название открытого задания", example = "Updated dataset analysis task")
    @NotBlank(message = "Open task title is required")
    String title,

    @Schema(description = "Краткое описание открытого задания", example = "Updated short description")
    @NotBlank(message = "Open task short description is required")
    String shortDescription,

    @Schema(description = "Полное условие открытого задания", example = "Updated task condition")
    @NotBlank(message = "Open task condition is required")
    String conditionText,

    @Schema(description = "Признак открытого задания с кодом", example = "false")
    @NotNull(message = "Coding flag is required")
    Boolean withCoding,

    @Schema(description = "Максимальный балл за открытое задание. Целое число от 1 до 100", example = "90")
    @NotNull(message = "Maximum score is required")
    @Min(value = 1, message = "Maximum score must be at least 1")
    @Max(value = 100, message = "Maximum score must not exceed 100")
    Integer maxScore,

    @Schema(description = "Схема оценивания открытого задания в текстовом или Markdown-формате", example = "Analysis - 70 points; conclusions - 20 points")
    @NotBlank(message = "Marking scheme is required")
    String markingScheme
) {
}
