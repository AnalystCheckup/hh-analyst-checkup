package ru.hh.school.analyst.submission.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import ru.hh.school.analyst.storage.dto.FileShortResponse;
import ru.hh.school.analyst.submission.entity.AnswerStatus;

import java.time.Instant;
import java.util.List;

@Schema(description = "Информация об ответе на задание")
public record OpenTaskAnswerShortResponse(
    @Schema(description = "Идентификатор ответа на задание")
    Long id,

    @Schema(description = "Идентификатор назначения")
    Long assignmentId,

    @Schema(description = "Файлы ответа")
    List<FileShortResponse> files,

    @Schema(description = "Статус ответа на задание")
    AnswerStatus status,

    @Schema(description = "Время добавления ответа", example = "2026-06-08T15:25:00Z")
    Instant createdAt,

    @Schema(description = "Время изменения ответа", example = "2026-06-08T15:25:00Z")
    Instant updatedAt
) {
}
