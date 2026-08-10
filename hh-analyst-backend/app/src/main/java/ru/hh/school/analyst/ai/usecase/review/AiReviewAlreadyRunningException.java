package ru.hh.school.analyst.ai.usecase.review;

/**
 * Проверка этого ответа уже выполняется.
 *
 * <p>Отдельная причина, а не разновидность «сервис занят»: здесь ждать осмысленно и недолго —
 * результат вот-вот появится, достаточно перечитать через несколько секунд.
 */
public class AiReviewAlreadyRunningException extends RuntimeException {

  public AiReviewAlreadyRunningException(Long answerId) {
    super("Проверка этого ответа уже выполняется, результат появится через несколько секунд");
  }
}
