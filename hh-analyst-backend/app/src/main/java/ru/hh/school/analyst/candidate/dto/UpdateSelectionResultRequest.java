package ru.hh.school.analyst.candidate.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.NotNull;
import ru.hh.school.analyst.candidate.entity.SelectionResult;

public record UpdateSelectionResultRequest(

    @Schema(description = "Итоговый результат отбора кандидата",
        allowableValues = {"PASS", "REJECT", "PENDING"},
        example = "PASS"
    )
    @NotNull(message = "Selection result is required")
    SelectionResult selectionResult
) {
}
