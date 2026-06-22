package ru.hh.school.analyst.review.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import ru.hh.school.analyst.review.entity.OpenTaskReview;

import java.time.Instant;

@Schema(description = "Результат проверки открытого ответа")
public record OpenTaskReviewResponse(

    Long reviewId,
    Integer score,
    String comment,
    Long reviewerId,
    String reviewerEmail,
    Instant reviewedAt
) {

  public static OpenTaskReviewResponse from(OpenTaskReview review) {
    return new OpenTaskReviewResponse(
        review.getId(),
        review.getScore(),
        review.getComment(),
        review.getReviewer().getId(),
        review.getReviewer().getEmail(),
        review.getReviewedAt()
    );
  }
}
