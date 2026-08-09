package ru.hh.school.analyst.ai.usecase.review.controller;

/** Предварительная проверка этого ответа не проводилась. */
public class AiReviewNotFoundException extends RuntimeException {

  public AiReviewNotFoundException(Long answerId) {
    super("AI review for answer %d was not performed".formatted(answerId));
  }
}
