package ru.hh.school.analyst.review.exception;

public class OpenTaskAnswerNotFoundException extends RuntimeException {

  public OpenTaskAnswerNotFoundException(Long answerId) {
    super("Open task answer with id " + answerId + " was not found");
  }
}
