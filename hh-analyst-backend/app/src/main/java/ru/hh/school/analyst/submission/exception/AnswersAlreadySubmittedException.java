package ru.hh.school.analyst.submission.exception;

public class AnswersAlreadySubmittedException extends RuntimeException {
  public AnswersAlreadySubmittedException(String message) {
    super(message);
  }
}
