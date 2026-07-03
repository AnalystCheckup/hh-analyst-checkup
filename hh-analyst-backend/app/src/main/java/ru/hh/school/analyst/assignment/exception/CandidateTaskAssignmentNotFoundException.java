package ru.hh.school.analyst.assignment.exception;

public class CandidateTaskAssignmentNotFoundException extends RuntimeException {

  public CandidateTaskAssignmentNotFoundException(Long assignmentId) {
    super("Candidate task assignment with id %d not found".formatted(assignmentId));
  }
}
