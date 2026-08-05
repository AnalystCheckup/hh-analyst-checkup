package ru.hh.school.analyst.review.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import ru.hh.school.analyst.candidate.dto.UserResponse;
import ru.hh.school.analyst.review.entity.OpenTaskReview;

import java.time.Instant;

@Schema(description = "Результат проверки открытого ответа")
public record ReviewResponse(

    @Schema(description = "ID проверки", example = "1")
    Long reviewId,

    @Schema(description = "ID ответа", example = "10")
    Long answerId,

    @Schema(description = "Балл", example = "85")
    Integer score,

    @Schema(description = "Комментарий", example = "Good solution")
    String comment,

    @Schema(description = "Время проверки")
    Instant reviewedAt,

    @Schema(description = "Ревьюер")
    UserResponse reviewer
) {
  public static ReviewResponse from(OpenTaskReview review) {
    return new ReviewResponse(
        review.getId(),
        review.getAnswer().getId(),
        review.getScore(),
        review.getComment(),
        review.getReviewedAt(),
        UserResponse.from(review.getReviewer(), null)
    );
  }
}
