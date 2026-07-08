package ru.hh.school.analyst.candidate.dto;


import io.swagger.v3.oas.annotations.media.Schema;
import ru.hh.school.analyst.candidate.entity.SelectionResult;

import java.math.BigDecimal;

@Schema(description = "Результат завершения проверки кандидата")
public record CandidateSelectionResultResponse(

    @Schema(description = "Идентификатор кандидата")
    Long candidateId,

    @Schema(description = "Сумма набранных баллов")
    Long totalScore,

    @Schema(description = "Сумма максимальных баллов")
    Long totalMaxScore,

    @Schema(description = "Итоговый процент")
    BigDecimal percentage,

    @Schema(description = "Итоговый результат отбора")
    SelectionResult selectionResult
) {
}
