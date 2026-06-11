package ru.hh.school.analyst.task.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.DecimalMax;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

import java.math.BigDecimal;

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

    @Schema(description = "Максимальный балл за задание. Допустимый диапазон: от 0 до 100", example = "67")
    @NotNull(message = "Maximum score is required")
    @DecimalMin(value = "0.00", message = "Maximum score must be at least 0")
    @DecimalMax(value = "100.00", message = "Maximum score must not exceed 100")
    BigDecimal maxScore,

    @Schema(description = "Схема оценивания задания в текстовом или Markdown-формате", example = "Analysis - 70 points; conclusions - 20 points")
    @NotBlank(message = "Marking scheme is required")
    String markingScheme
) {
}