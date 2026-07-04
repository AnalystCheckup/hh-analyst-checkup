package ru.hh.school.analyst.candidate.dto;

import jakarta.validation.constraints.NotNull;
import ru.hh.school.analyst.candidate.entity.SelectionResult;

public record UpdateSelectionResultRequest(

    @NotNull(message = "Selection result is required")
    SelectionResult selectionResult
) {
}
