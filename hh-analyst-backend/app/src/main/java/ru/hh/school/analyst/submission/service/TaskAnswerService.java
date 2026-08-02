package ru.hh.school.analyst.submission.service;

import org.springframework.stereotype.Service;
import ru.hh.school.analyst.review.service.TestReviewService;

@Service
public class TaskAnswerService {
  private final OpenTaskAnswerService openTaskAnswerService;
  private final TestReviewService testReviewService;


  public TaskAnswerService(OpenTaskAnswerService openTaskAnswerService, TestReviewService testReviewService) {
    this.openTaskAnswerService = openTaskAnswerService;
    this.testReviewService = testReviewService;
  }

  public void submitAnswers(Long userId) {
    openTaskAnswerService.submitAllAnswers(userId);
    testReviewService.reviewTestsByCandidate(userId);
  }
}
