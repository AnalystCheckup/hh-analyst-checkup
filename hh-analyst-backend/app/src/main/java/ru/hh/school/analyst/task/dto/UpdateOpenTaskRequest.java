package ru.hh.school.analyst.task.dto;

import jakarta.validation.constraints.DecimalMax;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

import java.math.BigDecimal;

public record UpdateOpenTaskRequest(

    @NotBlank(message = "Task title is required")
    String title,

    @NotBlank(message = "Task short description is required")
    String shortDescription,

    @NotBlank(message = "Task condition is required")
    String conditionText,

    @NotNull(message = "Maximum score is required")
    @DecimalMin(value = "0.00", message = "Maximum score must be at least 0")
    @DecimalMax(value = "100.00", message = "Maximum score must not exceed 100")
    BigDecimal maxScore,

    @NotBlank(message = "Marking scheme is required")
    String markingScheme
) {
}