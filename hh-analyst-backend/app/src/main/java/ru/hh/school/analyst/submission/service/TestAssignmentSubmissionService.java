package ru.hh.school.analyst.submission.service;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.ObjectProvider;
import org.springframework.stereotype.Service;
import ru.hh.school.analyst.assignment.entity.TestAssignment;
import ru.hh.school.analyst.assignment.entity.TestAssignmentStatus;
import ru.hh.school.analyst.assignment.repository.TestAssignmentRepository;

import java.util.List;

@Service
public class TestAssignmentSubmissionService {

  private static final Logger log = LoggerFactory.getLogger(TestAssignmentSubmissionService.class);

  private static final List<TestAssignmentStatus> ACTIVE_STATUSES = List.of(TestAssignmentStatus.ASSIGNED, TestAssignmentStatus.IN_PROGRESS);
  private final TestAssignmentFinishService finishService;
  private final TestAssignmentRepository testAssignmentRepository;
  private final ObjectProvider<TestAssignmentChecker> checkerProvider;

  public TestAssignmentSubmissionService(TestAssignmentFinishService finishService, TestAssignmentRepository testAssignmentRepository, ObjectProvider<TestAssignmentChecker> checkerProvider) {
    this.finishService = finishService;
    this.testAssignmentRepository = testAssignmentRepository;
    this.checkerProvider = checkerProvider;
  }

  public void submit(Long testAssignmentId, Long userId) {
    boolean finished = finishService.finishByCandidate(testAssignmentId, userId);

    if (finished) {
      checkAnswers(testAssignmentId);
    }
  }

  public void submitAll(Long userId) {
    List<TestAssignment> tests = testAssignmentRepository.findAllByAccountUserIdAndStatusIn(userId, ACTIVE_STATUSES);
    tests.forEach(test -> submit(test.getId(), userId));
  }

  public void submitExpired(Long testAssignmentId) {
    boolean finished = finishService.finishExpired(testAssignmentId);

    if (finished) {
      checkAnswers(testAssignmentId);
    }
  }

  private void checkAnswers(Long testAssignmentId) {
    TestAssignmentChecker checker = checkerProvider.getIfAvailable();

    if (checker == null) {
      log.atWarn()
          .addKeyValue("testAssignmentId", testAssignmentId)
          .log("Test assignment checker is not available");
      return;
    }

    try {
      checker.check(testAssignmentId);
    } catch (RuntimeException exception) {
      log.atError()
          .addKeyValue("testAssignmentId", testAssignmentId)
          .setCause(exception)
          .log("Failed to check submitted test automatically");
    }
  }
}
