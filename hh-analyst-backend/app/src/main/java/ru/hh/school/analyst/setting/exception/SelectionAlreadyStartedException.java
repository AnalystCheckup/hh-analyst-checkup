package ru.hh.school.analyst.setting.exception;

public class SelectionAlreadyStartedException extends RuntimeException {
  public SelectionAlreadyStartedException(String message) {
    super(message);
  }
}
