package ru.hh.school.analyst.assignment.exception;

public class CandidateTaskAssignmentNotFoundException extends RuntimeException {

  public CandidateTaskAssignmentNotFoundException(Long assignmentId) {
    super("Candidate task assignment with id %d not found".formatted(assignmentId));
  }

  public CandidateTaskAssignmentNotFoundException(Long taskId, Long userId) {
    super("Open task %d is not assigned to user %d".formatted(taskId, userId));
  }
}
