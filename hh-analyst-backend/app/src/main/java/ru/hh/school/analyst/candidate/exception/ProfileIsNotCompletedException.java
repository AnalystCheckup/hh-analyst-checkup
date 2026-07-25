package ru.hh.school.analyst.candidate.exception;

public class ProfileIsNotCompletedException extends RuntimeException {
  public ProfileIsNotCompletedException(String message) {
    super(message);
  }
}
