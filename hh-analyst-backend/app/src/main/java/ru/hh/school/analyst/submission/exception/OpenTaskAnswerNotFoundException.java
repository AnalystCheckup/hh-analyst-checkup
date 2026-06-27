package ru.hh.school.analyst.submission.exception;

public class OpenTaskAnswerNotFoundException extends RuntimeException {
  public OpenTaskAnswerNotFoundException(Long answerId) {
    super("OpenTaskAnswer not found: " + answerId);
  }
}
