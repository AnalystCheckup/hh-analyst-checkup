package ru.hh.school.analyst.ai.usecase.review.dto;

import ru.hh.school.analyst.ai.orchestration.ExecutionMetadata;

/**
 * Итог предварительной проверки одного ответа.
 *
 * <p>Отказ несёт {@link ReviewRejection}, а не строку с кодом: вызывающей стороне нужен и текст
 * для проверяющего, и признак повторяемости, и оба уже посчитаны.
 *
 * @see ReviewRejection#retryable()
 */
public sealed interface AiReviewOutcome {

  /**
   * @param promptVersion версия инструкций, по которым получен вердикт; сохраняется вместе с
   *                      оценкой, иначе после первой же правки промпта старые и новые результаты
   *                      окажутся несопоставимы
   * @param maxScore      шкала задания на момент проверки: её могут изменить позже, а сохранённый
   *                      балл должен остаться истолкуемым
   */
  record Completed(
      AiReviewVerdict verdict,
      ExecutionMetadata metadata,
      String promptVersion,
      int maxScore
  ) implements AiReviewOutcome {
  }

  record Rejected(ReviewRejection reason) implements AiReviewOutcome {
  }
}
