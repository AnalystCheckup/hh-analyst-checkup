package ru.hh.school.analyst.task.exception;

public class TaskStatusConflictException extends RuntimeException {

  public TaskStatusConflictException(String message) {
    super(message);
  }
}
