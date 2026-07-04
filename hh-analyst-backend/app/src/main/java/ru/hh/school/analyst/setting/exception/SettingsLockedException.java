package ru.hh.school.analyst.setting.exception;

public class SettingsLockedException extends RuntimeException {
  public SettingsLockedException(String message) {
    super(message);
  }
}
