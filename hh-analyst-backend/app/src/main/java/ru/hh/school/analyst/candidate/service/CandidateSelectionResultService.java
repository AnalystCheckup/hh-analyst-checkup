package ru.hh.school.analyst.candidate.service;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import ru.hh.school.analyst.assignment.entity.CandidateTaskAssignment;
import ru.hh.school.analyst.assignment.entity.TestAssignment;
import ru.hh.school.analyst.assignment.entity.TestAssignmentStatus;
import ru.hh.school.analyst.assignment.entity.TestTaskAssignment;
import ru.hh.school.analyst.assignment.repository.CandidateTaskAssignmentRepository;
import ru.hh.school.analyst.assignment.repository.TestAssignmentRepository;
import ru.hh.school.analyst.candidate.dto.CandidateSelectionResultResponse;
import ru.hh.school.analyst.candidate.entity.Role;
import ru.hh.school.analyst.candidate.entity.SelectionResult;
import ru.hh.school.analyst.candidate.entity.User;
import ru.hh.school.analyst.candidate.exception.CandidateSelectionResultException;
import ru.hh.school.analyst.config.properties.SelectionResultProperties;
import ru.hh.school.analyst.review.entity.OpenTaskReview;
import ru.hh.school.analyst.review.entity.TestReview;
import ru.hh.school.analyst.review.repository.OpenTaskReviewRepository;
import ru.hh.school.analyst.review.repository.TestReviewRepository;
import ru.hh.school.analyst.submission.entity.AnswerStatus;
import ru.hh.school.analyst.submission.entity.OpenTaskAnswer;
import ru.hh.school.analyst.submission.repository.OpenTaskAnswerRepository;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.List;
import java.util.Map;
import java.util.function.Function;
import java.util.stream.Collectors;

@Service
public class CandidateSelectionResultService {

  private static final Logger log = LoggerFactory.getLogger(CandidateSelectionResultService.class);

  private final UserService userService;
  private final CandidateTaskAssignmentRepository assignmentRepository;
  private final OpenTaskAnswerRepository answerRepository;
  private final OpenTaskReviewRepository reviewRepository;
  private final TestAssignmentRepository testAssignmentRepository;
  private final TestReviewRepository testReviewRepository;
  private final SelectionResultProperties properties;

  public CandidateSelectionResultService(
      UserService userService,
      CandidateTaskAssignmentRepository assignmentRepository,
      OpenTaskAnswerRepository answerRepository,
      OpenTaskReviewRepository reviewRepository,
      TestAssignmentRepository testAssignmentRepository,
      TestReviewRepository testReviewRepository,
      SelectionResultProperties properties
  ) {
    this.userService = userService;
    this.assignmentRepository = assignmentRepository;
    this.answerRepository = answerRepository;
    this.reviewRepository = reviewRepository;
    this.testAssignmentRepository = testAssignmentRepository;
    this.testReviewRepository = testReviewRepository;
    this.properties = properties;
  }

  @Transactional
  public CandidateSelectionResultResponse completeReview(Long candidateId) {
    User candidate = userService.getByIdOrThrow(candidateId);
    validateCandidate(candidate);

    ScoreSummary openTasksScore = calculateOpenTasksScore(candidateId);
    ScoreSummary testScore = calculateTestScore(candidateId);

    long totalScore = openTasksScore.score() + testScore.score();
    long totalMaxScore = openTasksScore.maxScore() + testScore.maxScore();

    SelectionResult selectionResult;
    BigDecimal percentage;

    if (totalMaxScore == 0) {
      selectionResult = SelectionResult.REJECT;
      percentage = BigDecimal.ZERO.setScale(2);
    } else {
      selectionResult = totalScore * 100 >= totalMaxScore * properties.passPercentage() ? SelectionResult.PASS : SelectionResult.REJECT;

      percentage = BigDecimal.valueOf(totalScore)
          .multiply(BigDecimal.valueOf(100))
          .divide(
              BigDecimal.valueOf(totalMaxScore),
              2,
              RoundingMode.HALF_UP
          );
    }

    candidate.setSelectionResult(selectionResult);

    log.info(
        "Candidate review completed: candidateId={}, totalScore={}, totalMaxScore={}, percentage={}, selectionResult={}",
        candidateId,
        totalScore,
        totalMaxScore,
        percentage,
        selectionResult
    );

    return new CandidateSelectionResultResponse(candidateId, totalScore, totalMaxScore, percentage, selectionResult);
  }

  private ScoreSummary calculateOpenTasksScore(Long candidateId) {
    List<CandidateTaskAssignment> assignments = assignmentRepository
        .findAllForSelectionCalculation(candidateId);

    if (assignments.isEmpty()) {
      return new ScoreSummary(0, 0);
    }

    List<Long> assignmentIds = assignments.stream()
        .map(CandidateTaskAssignment::getId)
        .toList();

    Map<Long, OpenTaskAnswer> answersByAssignmentId =
        answerRepository
            .findAllByCandidateTaskAssignmentIdInAndStatus(assignmentIds, AnswerStatus.SUBMITTED)
            .stream()
            .collect(Collectors.toMap(
                answer -> answer.getCandidateTaskAssignment().getId(),
                Function.identity()
            ));

    List<Long> answerIds = answersByAssignmentId.values()
        .stream()
        .map(OpenTaskAnswer::getId)
        .toList();

    Map<Long, OpenTaskReview> reviewsByAnswerId = answerIds.isEmpty() ? Map.of() : reviewRepository.findAllByAnswerIdIn(answerIds)
        .stream()
        .collect(Collectors.toMap(
            review -> review.getAnswer().getId(),
            Function.identity()
        ));

    long score = 0;
    long maxScore = 0;

    for (CandidateTaskAssignment assignment : assignments) {
      Integer taskMaxScore = assignment.getOpenTask().getMaxScore();

      if (taskMaxScore == null || taskMaxScore < 0) {
        throw new CandidateSelectionResultException("Open task max score must not be negative");
      }

      maxScore += taskMaxScore;
      OpenTaskAnswer answer = answersByAssignmentId.get(assignment.getId());

      if (answer == null) {
        continue;
      }

      OpenTaskReview review = reviewsByAnswerId.get(answer.getId());

      if (review != null) {
        score += review.getScore();
      }
    }

    return new ScoreSummary(score, maxScore);
  }

  private ScoreSummary calculateTestScore(Long candidateId) {
    List<TestAssignment> testAssignments = testAssignmentRepository
        .findAllByAccountUserIdAndStatus(candidateId, TestAssignmentStatus.FINISHED);

    if (testAssignments.isEmpty()) {
      return new ScoreSummary(0, 0);
    }

    List<Long> testAssignmentIds = testAssignments.stream()
        .map(TestAssignment::getId)
        .toList();

    Map<Long, TestReview> reviewsByAssignmentId =
        testReviewRepository.findAllByTestAssignmentIdIn(testAssignmentIds)
            .stream()
            .collect(Collectors.toMap(
                review -> review.getTestAssignment().getId(),
                Function.identity()
            ));

    long score = 0;
    long maxScore = 0;

    for (TestAssignment testAssignment : testAssignments) {
      for (TestTaskAssignment taskAssignment : testAssignment.getTasks()) {
        Integer taskMaxScore = taskAssignment.getTestTask().getScore();

        if (taskMaxScore == null || taskMaxScore < 0) {
          throw new CandidateSelectionResultException("Test task max score must not be negative");
        }

        maxScore += taskMaxScore;
      }

      TestReview review = reviewsByAssignmentId.get(testAssignment.getId());

      if (review != null) {
        score += review.getScore();
      }
    }

    return new ScoreSummary(score, maxScore);
  }

  private void validateCandidate(User candidate) {
    if (candidate.getRole() != Role.CANDIDATE) {
      throw new CandidateSelectionResultException("Selection result can be calculated only for a candidate");
    }

    SelectionResult selectionResult = candidate.getSelectionResult();

    if (selectionResult != SelectionResult.PENDING && selectionResult != SelectionResult.PASS && selectionResult != SelectionResult.REJECT) {
      throw new CandidateSelectionResultException("Selection result cannot be calculated before candidate submission");
    }
  }

  private record ScoreSummary(long score, long maxScore) {
  }
}
