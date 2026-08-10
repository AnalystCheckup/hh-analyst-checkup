package ru.hh.school.analyst.ai.usecase.review;

public class OpenTaskAnswerNotFoundException extends RuntimeException {

  public OpenTaskAnswerNotFoundException(Long answerId) {
    super("Open task answer %d not found".formatted(answerId));
  }
}
