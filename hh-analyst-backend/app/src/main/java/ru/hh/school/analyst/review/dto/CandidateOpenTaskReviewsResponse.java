package ru.hh.school.analyst.review.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import ru.hh.school.analyst.candidate.entity.User;

import java.util.List;

@Schema(description = "Сданные ответы кандидата для проверки")
public record CandidateOpenTaskReviewsResponse(

    @Schema(description = "Идентификатор кандидата")
    Long candidateId,

    @Schema(description = "Email кандидата")
    String email,

    @Schema(description = "Имя кандидата")
    String firstName,

    @Schema(description = "Фамилия кандидата")
    String lastName,

    @Schema(description = "Сданные ответы")
    List<OpenTaskAnswerForReviewResponse> answers
) {

  public static CandidateOpenTaskReviewsResponse from(User candidate, List<OpenTaskAnswerForReviewResponse> answers) {
    return new CandidateOpenTaskReviewsResponse(
        candidate.getId(),
        candidate.getEmail(),
        candidate.getFirstName(),
        candidate.getLastName(),
        answers
    );
  }
}
