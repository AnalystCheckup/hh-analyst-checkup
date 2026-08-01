package ru.hh.school.analyst.submission.service;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import ru.hh.school.analyst.assignment.entity.TestAssignment;
import ru.hh.school.analyst.assignment.entity.TestAssignmentStatus;
import ru.hh.school.analyst.assignment.entity.TestTaskAssignment;
import ru.hh.school.analyst.assignment.exception.CandidateTaskAssignmentNotFoundException;
import ru.hh.school.analyst.assignment.repository.TestAssignmentRepository;
import ru.hh.school.analyst.assignment.repository.TestAssignmentTaskRepository;
import ru.hh.school.analyst.candidate.repository.UserRepository;
import ru.hh.school.analyst.submission.entity.TestTaskAnswer;
import ru.hh.school.analyst.submission.exception.BusinessRuleSubmissionViolationException;
import ru.hh.school.analyst.submission.repository.TestTaskAnswerRepository;

import java.time.Instant;
import java.util.List;
import java.util.Map;
import java.util.function.Function;
import java.util.stream.Collectors;

@Service
public class TestAssignmentFinishService {

  private final TestAssignmentRepository testAssignmentRepository;
  private final TestAssignmentTaskRepository taskAssignmentRepository;
  private final TestTaskAnswerRepository answerRepository;
  private final UserRepository userRepository;

  public TestAssignmentFinishService(TestAssignmentRepository testAssignmentRepository, TestAssignmentTaskRepository taskAssignmentRepository, TestTaskAnswerRepository answerRepository, UserRepository userRepository) {
    this.testAssignmentRepository = testAssignmentRepository;
    this.taskAssignmentRepository = taskAssignmentRepository;
    this.answerRepository = answerRepository;
    this.userRepository = userRepository;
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
      createMissingAnswersWithZeroScore(assignment.getId());
    } else {
      validateAllQuestionsAnswered(assignment.getId());
    }

    assignment.finish();
    return true;
  }

  @Transactional
  public boolean finishExpired(Long testAssignmentId) {
    Long userId = testAssignmentRepository
        .findAccountUserIdById(testAssignmentId)
        .orElseThrow(() -> new CandidateTaskAssignmentNotFoundException(testAssignmentId));

    userRepository.acquireLock(userId);

    TestAssignment assignment = testAssignmentRepository
        .findById(testAssignmentId)
        .orElseThrow(() -> new CandidateTaskAssignmentNotFoundException(testAssignmentId));

    if (assignment.getStatus() != TestAssignmentStatus.IN_PROGRESS || !isExpired(assignment)) {
      return false;
    }

    createMissingAnswersWithZeroScore(testAssignmentId);
    assignment.finish();

    return true;
  }

  private void validateAllQuestionsAnswered(Long testAssignmentId) {
    List<TestTaskAssignment> tasks = taskAssignmentRepository.findAllByTestAssignmentId(testAssignmentId);

    Map<Long, TestTaskAnswer> answersByTaskAssignment =
        answerRepository.findAllByTestTaskAssignmentTestAssignmentId(testAssignmentId)
            .stream()
            .collect(Collectors.toMap(
                answer -> answer.getTestTaskAssignment().getId(),
                Function.identity()
            ));

    boolean hasMissingAnswer = tasks.stream()
        .anyMatch(task -> {
          TestTaskAnswer answer = answersByTaskAssignment.get(task.getId());
          return answer == null || answer.getSelectedOptions().isEmpty();
        });

    if (hasMissingAnswer) {
      throw new BusinessRuleSubmissionViolationException("Every test task must have an answer before submission");
    }
  }

  private void createMissingAnswersWithZeroScore(Long testAssignmentId) {
    List<TestTaskAssignment> tasks = taskAssignmentRepository.findAllByTestAssignmentId(testAssignmentId);

    Map<Long, TestTaskAnswer> existingAnswers =
        answerRepository.findAllByTestTaskAssignmentTestAssignmentId(testAssignmentId)
            .stream()
            .collect(Collectors.toMap(
                answer -> answer.getTestTaskAssignment().getId(),
                Function.identity()
            ));

    List<TestTaskAnswer> missingAnswers = tasks.stream()
        .filter(task -> !existingAnswers.containsKey(task.getId()))
        .map(task -> {
          TestTaskAnswer answer = new TestTaskAnswer(task);
          answer.assignScore(0);
          return answer;
        })
        .toList();

    answerRepository.saveAll(missingAnswers);

    existingAnswers.values().stream()
        .filter(answer -> answer.getSelectedOptions().isEmpty())
        .filter(answer -> answer.getScore() == null)
        .forEach(answer -> answer.assignScore(0));
  }

  private boolean isExpired(TestAssignment assignment) {
    return assignment.getExpiresAt() != null && !assignment.getExpiresAt().isAfter(Instant.now());
  }
}
