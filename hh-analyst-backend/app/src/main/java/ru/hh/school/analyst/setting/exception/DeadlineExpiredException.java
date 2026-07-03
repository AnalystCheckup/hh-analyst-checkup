package ru.hh.school.analyst.setting.exception;

public class DeadlineExpiredException extends RuntimeException {
  public DeadlineExpiredException() {
    super("Deadline has expired");
  }
}
