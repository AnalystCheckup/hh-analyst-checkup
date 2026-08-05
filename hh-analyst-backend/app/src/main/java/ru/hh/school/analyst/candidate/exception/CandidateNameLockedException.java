package ru.hh.school.analyst.candidate.exception;

public class CandidateNameLockedException extends RuntimeException {
  public CandidateNameLockedException(String message) {
    super(message);
  }
}
