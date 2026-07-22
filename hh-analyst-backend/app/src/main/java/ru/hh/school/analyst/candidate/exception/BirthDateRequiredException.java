package ru.hh.school.analyst.candidate.exception;

public class BirthDateRequiredException extends RuntimeException {
  public BirthDateRequiredException(String message) {
    super(message);
  }
}
