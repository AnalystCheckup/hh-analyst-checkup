package ru.hh.school.analyst.task.dto.openTask;

import io.swagger.v3.oas.annotations.media.Schema;
import ru.hh.school.analyst.storage.dto.FileResponse;

import java.util.List;

public record CandidateOpenTaskResponse(
    @Schema(description = "Идентификатор открытого задания", example = "67")
    Long id,

    @Schema(description = "Название открытого задания", example = "Dataset analysis task")
    String title,

    @Schema(description = "Полное условие открытого задания", example = "Download the dataset, analyze the data, and upload the result file")
    String conditionText,

    @Schema(description = "Признак открытого задания с кодом", example = "true")
    Boolean withCoding,

    @Schema(description = "Максимальный балл", example = "100")
    Integer maxScore,

    List<FileResponse> files
) {
}
