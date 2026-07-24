package ru.hh.school.analyst.candidate.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import ru.hh.school.analyst.candidate.entity.SelectionResult;

@Schema(description = "Абитуриент в дашборде отбора")
public record CandidateDashboardResponse(
    @Schema(description = "Id абитуриента", example = "12345")
    Long userId,

    @Schema(description = "Имя абитуриента", example = "Константин")
    String firstName,

    @Schema(description = "Фамилия абитуриента", example = "Циолковский")
    String lastName,

    @Schema(description = "Отчество абитуриента. Может отсутствовать", example = "Эдуардович")
    String middleName,

    @Schema(description = "Email абитуриента", example = "candidate@example.com")
    String email,

    @Schema(description = "Возраст абитуриента. Может отсутствовать", example = "24")
    Integer age,

    @Schema(description = "ВУЗ абитуриента. Может отсутствовать", example = "МГУ имени М. В. Ломоносова")
    String university,

    @Schema(description = "Результат отбора: PASS, REJECT или PENDING (на рассмотрении)", example = "PASS")
    SelectionResult selectionResult,

    @Schema(description = "Суммарный балл за все проверенные задания", example = "185")
    long totalScore
) {
}
