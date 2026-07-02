package ru.hh.school.analyst.assignment.service;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import ru.hh.school.analyst.assignment.entity.CandidateTaskAssignment;
import ru.hh.school.analyst.assignment.exception.CandidateTaskAssignmentNotFoundException;
import ru.hh.school.analyst.assignment.repository.CandidateTaskAssignmentRepository;
import ru.hh.school.analyst.task.dto.CandidateOpenTaskResponse;
import ru.hh.school.analyst.task.entity.OpenTask;

import java.util.List;

@Service
public class CandidateTaskAssignmentService {

  private final CandidateTaskAssignmentRepository assignmentRepository;

  public CandidateTaskAssignmentService(CandidateTaskAssignmentRepository assignmentRepository) {
    this.assignmentRepository = assignmentRepository;
  }

  // TODO: добавить аналогичный метод для MCQ заданий
  @Transactional(readOnly = true)
  public List<CandidateOpenTaskResponse> getAssignedOpenTasks(Long userId) {
    return assignmentRepository.findAllByAccountUserId(userId).stream()
        .map(CandidateTaskAssignment::getOpenTask)
        .filter(OpenTask::isPublished)
        .map(CandidateOpenTaskResponse::from)
        .toList();
  }

  @Transactional(readOnly = true)
  public CandidateTaskAssignment getByIdAndUserIdOrThrow(Long assignmentId, Long userId) {
    return assignmentRepository.findByIdAndAccountUserId(assignmentId, userId)
        .orElseThrow(() -> new CandidateTaskAssignmentNotFoundException(assignmentId));
  }
}
