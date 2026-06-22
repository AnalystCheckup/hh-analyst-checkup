package ru.hh.school.analyst.review.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import ru.hh.school.analyst.submission.entity.OpenTaskAnswer;

import java.time.Instant;

@Schema(description = "Краткая информация об открытом ответе")
public record OpenTaskAnswerShortResponse(

    @Schema(description = "ID ответа", example = "10")
    Long answerId,

    @Schema(description = "Название открытого задания", example = "SQL analysis task")
    String taskTitle,

    @Schema(description = "Email кандидата", example = "candidate@test.ru")
    String candidateEmail,

    @Schema(description = "Имя кандидата", example = "Иван")
    String firstName,

    @Schema(description = "Фамилия кандидата", example = "Иванов")
    String lastName,

    @Schema(description = "Дата сдачи", example = "2026-06-21T12:00:00Z")
    Instant submittedAt
) {

  public static OpenTaskAnswerShortResponse from(OpenTaskAnswer answer) {
    return new OpenTaskAnswerShortResponse(
        answer.getId(),
        answer.getOpenTask().getTitle(),
        answer.getAccountUser().getEmail(),
        answer.getAccountUser().getFirstName(),
        answer.getAccountUser().getLastName(),
        answer.getSubmittedAt()
    );
  }
}
