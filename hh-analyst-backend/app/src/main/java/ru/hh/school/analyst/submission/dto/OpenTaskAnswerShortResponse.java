package ru.hh.school.analyst.submission.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import ru.hh.school.analyst.storage.dto.FileShortResponse;
import ru.hh.school.analyst.submission.entity.AnswerStatus;
import ru.hh.school.analyst.submission.entity.OpenTaskAnswer;

import java.time.Instant;

@Schema(description = "Информация об ответе на задание")
public record OpenTaskAnswerShortResponse(
    @Schema(description = "Идентификатор ответа на задание")
    Long id,

    @Schema(description = "Идентификатор назначения")
    Long assignmentId,

    @Schema(description = "Идентификатор открытого задания")
    Long openTaskId,

//    @Schema(description = "Файл ответа")
//    FileShortResponse file,

    @Schema(description = "Статус ответа на задание")
    AnswerStatus status,

    @Schema(description = "Время добавления ответа", example = "2026-06-08T15:25:00Z")
    Instant createdAt
) {
    public static OpenTaskAnswerShortResponse from(OpenTaskAnswer answer) {
        return new OpenTaskAnswerShortResponse(
            answer.getId(),
            answer.getCandidateTaskAssignment().getId(),
            answer.getCandidateTaskAssignment().getOpenTask().getId(),
//            FileShortResponse.from(answer.getFile()),
            answer.getStatus(),
            answer.getCreatedAt()
        );
    }
}
