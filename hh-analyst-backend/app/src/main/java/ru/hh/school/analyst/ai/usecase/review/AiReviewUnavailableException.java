package ru.hh.school.analyst.ai.usecase.review;

import ru.hh.school.analyst.ai.usecase.review.dto.ReviewRejection;

/**
 * Проверка не удалась по временной причине: площадки недоступны или исчерпали квоту.
 *
 * <p>В отличие от {@link AiReviewNotPossibleException}, повторить имеет смысл — квоты
 * восстанавливаются, а недоступная площадка возвращается в строй.
 */
public class AiReviewUnavailableException extends RuntimeException {

  private final ReviewRejection rejection;

  public AiReviewUnavailableException(ReviewRejection rejection) {
    super(rejection.message());
    this.rejection = rejection;
  }

  public ReviewRejection rejection() {
    return rejection;
  }
}
