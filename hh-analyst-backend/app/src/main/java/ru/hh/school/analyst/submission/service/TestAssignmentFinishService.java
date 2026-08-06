package ru.hh.school.analyst.submission.service;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import ru.hh.school.analyst.assignment.entity.TestAssignment;
import ru.hh.school.analyst.assignment.entity.TestAssignmentStatus;
import ru.hh.school.analyst.assignment.entity.TestTaskAssignment;
import ru.hh.school.analyst.assignment.exception.CandidateTaskAssignmentNotFoundException;
import ru.hh.school.analyst.assignment.repository.TestAssignmentRepository;
import ru.hh.school.analyst.candidate.repository.UserRepository;
import ru.hh.school.analyst.candidate.service.CandidateSubmissionStatusService;
import ru.hh.school.analyst.submission.entity.TestTaskAnswer;
import ru.hh.school.analyst.submission.exception.BusinessRuleSubmissionViolationException;
import ru.hh.school.analyst.submission.repository.TestTaskAnswerRepository;

import java.time.Instant;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.function.Function;
import java.util.stream.Collectors;

@Service
public class TestAssignmentFinishService {

  private static final List<TestAssignmentStatus> ACTIVE_STATUSES = List.of(TestAssignmentStatus.ASSIGNED, TestAssignmentStatus.IN_PROGRESS);
  private final TestAssignmentRepository testAssignmentRepository;
  private final TestTaskAnswerRepository answerRepository;
  private final UserRepository userRepository;
  private final CandidateSubmissionStatusService submissionStatusService;

  public TestAssignmentFinishService(TestAssignmentRepository testAssignmentRepository, TestTaskAnswerRepository answerRepository, UserRepository userRepository, CandidateSubmissionStatusService submissionStatusService) {
    this.testAssignmentRepository = testAssignmentRepository;
    this.answerRepository = answerRepository;
    this.userRepository = userRepository;
    this.submissionStatusService = submissionStatusService;
  }

  @Transactional
  public boolean finishByCandidate(Long testAssignmentId, Long userId) {
    userRepository.acquireLock(userId);

    TestAssignment assignment = testAssignmentRepository
        .findByIdAndAccountUserId(testAssignmentId, userId)
        .orElseThrow(() -> new CandidateTaskAssignmentNotFoundException(testAssignmentId));

    if (assignment.getStatus() == TestAssignmentStatus.FINISHED) {
      return false;
    }

    if (assignment.getStatus() != TestAssignmentStatus.IN_PROGRESS) {
      throw new BusinessRuleSubmissionViolationException("Only a test in progress can be submitted");
    }

    if (isExpired(assignment)) {
      createMissingAnswersWithZeroScore(assignment);
    } else {
      validateAllQuestionsAnswered(assignment);
    }

    assignment.finish();
    submissionStatusService.markPendingIfAllTasksSubmitted(userId);
    return true;
  }

  @Transactional
  public boolean finishExpired(Long testAssignmentId) {
    Long userId = testAssignmentRepository
        .findAccountUserIdById(testAssignmentId)
        .orElseThrow(() -> new CandidateTaskAssignmentNotFoundException(testAssignmentId));
    userRepository.acquireLock(userId);

    TestAssignment assignment = testAssignmentRepository
        .findByIdWithTasks(testAssignmentId)
        .orElseThrow(() -> new CandidateTaskAssignmentNotFoundException(testAssignmentId));

    if (assignment.getStatus() != TestAssignmentStatus.IN_PROGRESS || !isExpired(assignment)) {
      return false;
    }

    createMissingAnswersWithZeroScore(assignment);
    assignment.finish();
    submissionStatusService.markPendingIfAllTasksSubmitted(userId);
    return true;
  }


  @Transactional
  public Optional<Long> finishByDeadline(Long candidateId) {
    userRepository.acquireLock(candidateId);

    Optional<TestAssignment> assignmentOptional = testAssignmentRepository.findByAccountUserIdAndStatusIn(
        candidateId,
        ACTIVE_STATUSES
    );

    if (assignmentOptional.isEmpty()) {
      return Optional.empty();
    }

    TestAssignment assignment = assignmentOptional.get();
    Instant commonDeadline = assignment.getAccountUser().getTokenExpiresAt();

    if (commonDeadline == null || commonDeadline.isAfter(Instant.now())) {
      return Optional.empty();
    }

    createMissingAnswersWithZeroScore(assignment);
    assignment.finish();
    submissionStatusService.markPendingIfAllTasksSubmitted(candidateId);
    return Optional.of(assignment.getId());
  }

  private void createMissingAnswersWithZeroScore(TestAssignment assignment) {
    Map<Long, TestTaskAnswer> existingAnswers = getAnswersByTaskAssignment(assignment.getId());

    List<TestTaskAnswer> missingAnswers = assignment.getTasks().stream()
        .filter(task ->
                !existingAnswers.containsKey(task.getId())
        )
        .map(this::createEmptyAnswerWithZeroScore)
        .toList();

    answerRepository.saveAll(missingAnswers);

    existingAnswers.values().stream()
        .filter(answer -> answer.getSelectedOptions().isEmpty())
        .filter(answer -> answer.getScore() == null)
        .forEach(answer -> answer.assignScore(0));
  }

  private Map<Long, TestTaskAnswer> getAnswersByTaskAssignment(Long testAssignmentId) {
    return answerRepository.findAllByTestTaskAssignmentTestAssignmentId(testAssignmentId)
        .stream()
        .collect(Collectors.toMap(
            answer ->
                answer.getTestTaskAssignment().getId(),
            Function.identity()
        ));
  }

  private TestTaskAnswer createEmptyAnswerWithZeroScore(TestTaskAssignment taskAssignment) {
    TestTaskAnswer answer = new TestTaskAnswer(taskAssignment);
    answer.assignScore(0);
    return answer;
  }

  private void validateAllQuestionsAnswered(TestAssignment assignment) {
    Map<Long, TestTaskAnswer> answersByTaskAssignment = getAnswersByTaskAssignment(assignment.getId());

    boolean hasMissingAnswer = assignment.getTasks().stream()
        .anyMatch(taskAssignment -> {
          TestTaskAnswer answer = answersByTaskAssignment.get(taskAssignment.getId());
          return answer == null || answer.getSelectedOptions().isEmpty();
        });

    if (hasMissingAnswer) {
      throw new BusinessRuleSubmissionViolationException("Every test task must have an answer before submission");
    }
  }

  private boolean isExpired(TestAssignment assignment) {
    return assignment.getExpiresAt() != null && !assignment.getExpiresAt().isAfter(Instant.now());
  }
}
