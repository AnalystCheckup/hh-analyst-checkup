package ru.hh.school.analyst.candidate.exception;

public class CvRequestValidationException extends RuntimeException {

  public CvRequestValidationException(String message) {
    super(message);
  }
}
