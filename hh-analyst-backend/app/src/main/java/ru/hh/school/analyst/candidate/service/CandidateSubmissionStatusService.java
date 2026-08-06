package ru.hh.school.analyst.candidate.service;

import org.springframework.transaction.annotation.Transactional;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;
import ru.hh.school.analyst.assignment.entity.TestAssignmentStatus;
import ru.hh.school.analyst.assignment.repository.CandidateTaskAssignmentRepository;
import ru.hh.school.analyst.assignment.repository.TestAssignmentRepository;
import ru.hh.school.analyst.candidate.entity.Role;
import ru.hh.school.analyst.candidate.entity.SelectionResult;
import ru.hh.school.analyst.candidate.entity.User;
import ru.hh.school.analyst.candidate.exception.UserNotFoundException;
import ru.hh.school.analyst.candidate.repository.UserRepository;
import ru.hh.school.analyst.submission.entity.AnswerStatus;
import ru.hh.school.analyst.submission.repository.OpenTaskAnswerRepository;

@Service
public class CandidateSubmissionStatusService {

  private static final Logger log = LoggerFactory.getLogger(CandidateSubmissionStatusService.class);

  private final UserRepository userRepository;
  private final CandidateTaskAssignmentRepository openTaskAssignmentRepository;
  private final OpenTaskAnswerRepository openTaskAnswerRepository;
  private final TestAssignmentRepository testAssignmentRepository;

  public CandidateSubmissionStatusService(UserRepository userRepository, CandidateTaskAssignmentRepository openTaskAssignmentRepository, OpenTaskAnswerRepository openTaskAnswerRepository, TestAssignmentRepository testAssignmentRepository) {
    this.userRepository = userRepository;
    this.openTaskAssignmentRepository = openTaskAssignmentRepository;
    this.openTaskAnswerRepository = openTaskAnswerRepository;
    this.testAssignmentRepository = testAssignmentRepository;
  }

  @Transactional
  public void markPendingIfAllTasksSubmitted(Long candidateId) {
    User candidate = userRepository.findById(candidateId).orElseThrow(() -> new UserNotFoundException("User not found"));

    if (candidate.getRole() != Role.CANDIDATE) {
      return;
    }

    if (candidate.getSelectionResult() != SelectionResult.NOT_SUBMITTED) {
      return;
    }

    long assignedOpenTaskCount = openTaskAssignmentRepository.countByAccountUserId(candidateId);

    long submittedOpenTaskCount = openTaskAnswerRepository
        .countByCandidateTaskAssignmentAccountUserIdAndStatus(
            candidateId,
            AnswerStatus.SUBMITTED
        );

    boolean allOpenTasksSubmitted = assignedOpenTaskCount > 0 && assignedOpenTaskCount == submittedOpenTaskCount;

    boolean testSubmitted = testAssignmentRepository
        .existsByAccountUserIdAndStatus(
            candidateId,
            TestAssignmentStatus.FINISHED
        );

    if (!allOpenTasksSubmitted || !testSubmitted) {
      return;
    }

    candidate.setSelectionResult(SelectionResult.PENDING);

    log.atInfo()
        .addKeyValue("candidateId", candidateId)
        .log("Candidate submitted all tasks and moved to PENDING");
  }
}

