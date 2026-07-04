package ru.hh.school.analyst.candidate.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import ru.hh.school.analyst.candidate.entity.SelectionResult;

@Schema(description = "Абитуриент в дашборде отбора")
public record CandidateDashboardResponse(

    @Schema(description = "Имя абитуриента", example = "Константин")
    String firstName,

    @Schema(description = "Фамилия абитуриента", example = "Циолковский")
    String lastName,

    @Schema(description = "Email абитуриента", example = "candidate@example.com")
    String email,

    @Schema(description = "Результат отбора. null — решение ещё не принято", example = "PASS")
    SelectionResult selectionResult,

    @Schema(description = "Суммарный балл за все проверенные задания", example = "185")
    int totalScore
) {
    public CandidateDashboardResponse(String firstName, String lastName, String email, SelectionResult selectionResult, Long totalScore) {
        this(firstName, lastName, email, selectionResult, totalScore.intValue());
    }
}
