package ru.hh.school.analyst.ai.usecase.review;

import ru.hh.school.analyst.ai.usecase.review.dto.ReviewRejection;

/**
 * Проверить ответ нельзя, и повтор ничего не изменит: нет схемы оценивания, ответ слишком
 * короткий, файлы не читаются.
 *
 * <p>Отделено от {@link AiReviewUnavailableException} ради клиента: там имеет смысл предложить
 * повторить позже, здесь — отправить проверяющего оценивать вручную.
 */
public class AiReviewNotPossibleException extends RuntimeException {

  public AiReviewNotPossibleException(ReviewRejection rejection) {
    super(rejection.message());
  }
}
