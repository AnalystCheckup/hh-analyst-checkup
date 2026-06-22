package ru.hh.school.analyst.review.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import ru.hh.school.analyst.review.entity.OpenTaskReview;
import ru.hh.school.analyst.submission.entity.OpenTaskAnswer;

import java.time.Instant;

@Schema(description = "Карточка открытого ответа для проверки")
public record OpenTaskAnswerDetailsResponse(

    @Schema(description = "ID ответа", example = "1")
    Long answerId,

    @Schema(description = "Данные открытого задания")
    OpenTaskInfo task,

    @Schema(description = "Данные кандидата")
    CandidateInfo candidate,

    @Schema(description = "Файл ответа кандидата")
    AnswerFileInfo file,

    @Schema(description = "Дата сдачи", example = "2026-06-22T17:49:41Z")
    Instant submittedAt,

    @Schema(description = "Результат проверки. Null, если ответ еще не проверен")
    OpenTaskReviewResponse review
) {

  public static OpenTaskAnswerDetailsResponse from(OpenTaskAnswer answer, OpenTaskReview review) {
    return new OpenTaskAnswerDetailsResponse(
        answer.getId(),
        OpenTaskInfo.from(answer),
        CandidateInfo.from(answer),
        AnswerFileInfo.from(answer),
        answer.getSubmittedAt(),
        review == null ? null : OpenTaskReviewResponse.from(review)
    );
  }

  @Schema(description = "Информация об открытом задании")
  public record OpenTaskInfo(
      Long id,
      String title,
      String conditionText,
      String markingScheme,
      Integer maxScore,
      Boolean withCoding
  ) {
    public static OpenTaskInfo from(OpenTaskAnswer answer) {
      return new OpenTaskInfo(
          answer.getOpenTask().getId(),
          answer.getOpenTask().getTitle(),
          answer.getOpenTask().getConditionText(),
          answer.getOpenTask().getMarkingScheme(),
          answer.getOpenTask().getMaxScore(),
          answer.getOpenTask().getWithCoding()
      );
    }
  }

  @Schema(description = "Информация о кандидате")
  public record CandidateInfo(
      Long id,
      String email,
      String firstName,
      String lastName
  ) {
    public static CandidateInfo from(OpenTaskAnswer answer) {
      return new CandidateInfo(
          answer.getAccountUser().getId(),
          answer.getAccountUser().getEmail(),
          answer.getAccountUser().getFirstName(),
          answer.getAccountUser().getLastName()
      );
    }
  }

  @Schema(description = "Информация о файле ответа")
  public record AnswerFileInfo(
      Long id,
      String fileName,
      String contentType,
      Long sizeBytes
  ) {
    public static AnswerFileInfo from(OpenTaskAnswer answer) {
      return new AnswerFileInfo(
          answer.getFile().getId(),
          answer.getFile().getOriginalName(),
          answer.getFile().getContentType(),
          answer.getFile().getSizeBytes()
      );
    }
  }
}
