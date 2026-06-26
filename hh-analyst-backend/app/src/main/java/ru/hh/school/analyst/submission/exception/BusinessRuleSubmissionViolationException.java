package ru.hh.school.analyst.submission.exception;

public class BusinessRuleSubmissionViolationException extends RuntimeException {
  public BusinessRuleSubmissionViolationException(String message) {
    super(message);
  }
}
