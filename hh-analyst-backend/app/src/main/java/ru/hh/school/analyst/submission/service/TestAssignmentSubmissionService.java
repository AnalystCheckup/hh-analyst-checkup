package ru.hh.school.analyst.submission.service;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.ObjectProvider;
import org.springframework.stereotype.Service;

@Service
public class TestAssignmentSubmissionService {

  private static final Logger log = LoggerFactory.getLogger(TestAssignmentSubmissionService.class);

  private final TestAssignmentFinishService finishService;
  private final ObjectProvider<TestAssignmentChecker> checkerProvider;

  public TestAssignmentSubmissionService(TestAssignmentFinishService finishService, ObjectProvider<TestAssignmentChecker> checkerProvider) {
    this.finishService = finishService;
    this.checkerProvider = checkerProvider;
  }

  public void submit(Long testAssignmentId, Long userId) {
    boolean finished = finishService.finishByCandidate(testAssignmentId, userId);

    if (finished) {
      checkAnswers(testAssignmentId);
    }
  }

  public void submitExpired(Long testAssignmentId) {
    boolean finished = finishService.finishExpired(testAssignmentId);

    if (finished) {
      checkAnswers(testAssignmentId);
    }
  }

  public void submitByDeadline(Long candidateId) {
    finishService.finishByDeadline(candidateId).ifPresent(this::checkAnswers);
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
