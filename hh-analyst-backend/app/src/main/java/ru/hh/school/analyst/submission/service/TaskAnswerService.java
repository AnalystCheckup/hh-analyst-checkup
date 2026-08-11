package ru.hh.school.analyst.submission.service;

import org.springframework.stereotype.Service;
import ru.hh.school.analyst.candidate.service.CandidateSubmissionStatusService;
import ru.hh.school.analyst.review.service.TestReviewService;

@Service
public class TaskAnswerService {
  private final OpenTaskAnswerService openTaskAnswerService;
  private final TestAssignmentSubmissionService testAssignmentSubmissionService;
  private final TestReviewService testReviewService;
  private final CandidateSubmissionStatusService submissionStatusService;

  public TaskAnswerService(OpenTaskAnswerService openTaskAnswerService, TestAssignmentSubmissionService testAssignmentSubmissionService, TestReviewService testReviewService, CandidateSubmissionStatusService submissionStatusService) {
    this.openTaskAnswerService = openTaskAnswerService;
    this.testAssignmentSubmissionService = testAssignmentSubmissionService;
    this.testReviewService = testReviewService;
    this.submissionStatusService = submissionStatusService;
  }

  public void submitAnswers(Long userId) {
    submissionStatusService.validateCanSubmit(userId);
    openTaskAnswerService.submitAllAnswers(userId);
    testAssignmentSubmissionService.submitAll(userId);
    submissionStatusService.markPendingAfterSubmission(userId);
    testReviewService.reviewTestsByCandidate(userId);
  }
}
