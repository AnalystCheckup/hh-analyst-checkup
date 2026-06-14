package ru.hh.school.analyst.task.exception;

public class TaskNotFoundException extends RuntimeException {

  public TaskNotFoundException(Long taskId) {
    super("Task with id " + taskId + " was not found");
  }
}
