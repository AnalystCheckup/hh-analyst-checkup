package ru.hh.school.analyst.submission.service;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import ru.hh.school.analyst.assignment.entity.TestAssignmentStatus;
import ru.hh.school.analyst.assignment.repository.TestAssignmentRepository;

import java.time.Instant;
import java.util.List;

@Service
public class TestAssignmentScheduler {

  private static final Logger log = LoggerFactory.getLogger(TestAssignmentScheduler.class);

  private final TestAssignmentRepository assignmentRepository;
  private final TestAssignmentSubmissionService submissionService;

  public TestAssignmentScheduler(TestAssignmentRepository assignmentRepository, TestAssignmentSubmissionService submissionService) {
    this.assignmentRepository = assignmentRepository;
    this.submissionService = submissionService;
  }

  @Scheduled(fixedDelayString = "${app.tasks.test-expiration-check-delay-ms}")
  public void finishExpiredTests() {
    List<Long> expiredAssignmentIds = assignmentRepository.findIdsByStatusAndExpiresAtLessThanEqual(
        TestAssignmentStatus.IN_PROGRESS,
        Instant.now()
    );

    for (Long testAssignmentId : expiredAssignmentIds) {
      try {
        submissionService.submitExpired(testAssignmentId);
      } catch (RuntimeException exception) {
        log.atError()
            .addKeyValue("testAssignmentId", testAssignmentId)
            .setCause(exception)
            .log("Failed to finish expired test");
      }
    }
  }
}
