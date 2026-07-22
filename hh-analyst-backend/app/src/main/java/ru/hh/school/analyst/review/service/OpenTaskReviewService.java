package ru.hh.school.analyst.review.service;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import ru.hh.school.analyst.candidate.entity.Role;
import ru.hh.school.analyst.candidate.entity.User;
import ru.hh.school.analyst.candidate.service.UserService;
import ru.hh.school.analyst.review.dto.CandidateOpenTaskReviewsResponse;
import ru.hh.school.analyst.review.dto.OpenTaskAnswerForReviewResponse;
import ru.hh.school.analyst.review.dto.ReviewRequest;
import ru.hh.school.analyst.review.dto.ReviewResponse;
import ru.hh.school.analyst.review.entity.OpenTaskReview;
import ru.hh.school.analyst.review.exception.ReviewAlreadyExistsException;
import ru.hh.school.analyst.review.exception.ReviewNotFoundException;
import ru.hh.school.analyst.review.exception.ReviewValidationException;
import ru.hh.school.analyst.review.repository.OpenTaskReviewRepository;
import ru.hh.school.analyst.storage.dto.FileShortResponse;
import ru.hh.school.analyst.submission.entity.AnswerStatus;
import ru.hh.school.analyst.submission.entity.OpenTaskAnswer;
import ru.hh.school.analyst.submission.service.OpenTaskAnswerService;
import org.springframework.security.access.AccessDeniedException;

import java.time.Instant;
import java.util.List;
import java.util.Map;
import java.util.function.Function;
import java.util.stream.Collectors;


@Service
public class OpenTaskReviewService {

  private static final Logger log = LoggerFactory.getLogger(OpenTaskReviewService.class);

  private final OpenTaskReviewRepository reviewRepository;
  private final OpenTaskAnswerService answerService;
  private final UserService userService;
  private final OpenTaskReviewFileProvider fileProvider;

  public OpenTaskReviewService(OpenTaskReviewRepository reviewRepository, OpenTaskAnswerService answerService, UserService userService, OpenTaskReviewFileProvider fileProvider) {
    this.reviewRepository = reviewRepository;
    this.answerService = answerService;
    this.userService = userService;
    this.fileProvider = fileProvider;
  }

  @Transactional(readOnly = true)
  public CandidateOpenTaskReviewsResponse getCandidateReviews(Long candidateId) {
    User candidate = userService.getByIdOrThrow(candidateId);

    if (candidate.getRole() != Role.CANDIDATE) {
      throw new ReviewValidationException("Open task reviews are available only for candidates");
    }

    List<OpenTaskAnswer> answers = answerService.getSubmittedAnswersForReview(candidateId);

    List<Long> answerIds = answers.stream()
        .map(OpenTaskAnswer::getId)
        .toList();

    List<Long> taskIds = answers.stream()
        .map(answer -> answer.getCandidateTaskAssignment()
            .getOpenTask()
            .getId()
        )
        .distinct()
        .toList();

    Map<Long, OpenTaskReview> reviewsByAnswerId = getReviewsByAnswerId(answerIds);

    Map<Long, List<FileShortResponse>> answerFilesByAnswerId = fileProvider.getAnswerFilesByAnswerIds(answerIds);
    Map<Long, List<FileShortResponse>> taskFilesByTaskId = fileProvider.getTaskFilesByTaskIds(taskIds);

    List<OpenTaskAnswerForReviewResponse> answerResponses =
        answers.stream()
            .map(answer -> {
              Long answerId = answer.getId();

              Long taskId = answer.getCandidateTaskAssignment().getOpenTask().getId();

              return OpenTaskAnswerForReviewResponse.from(
                  answer,
                  reviewsByAnswerId.get(answerId),
                  taskFilesByTaskId.getOrDefault(taskId, List.of()),
                  answerFilesByAnswerId.getOrDefault(answerId, List.of())
              );
            })
            .toList();

    return CandidateOpenTaskReviewsResponse.from(
        candidate,
        answerResponses
    );
  }

  @Transactional
  public ReviewResponse create(Long answerId, ReviewRequest request, User reviewer) {
    validateReviewer(reviewer);

    OpenTaskAnswer answer = answerService.getByIdOrThrow(answerId);

    validateReview(answer, request.score());

    if (reviewRepository.existsByAnswerId(answerId)) {
      log.warn("Review already exists: answerId={}", answerId);
      throw new ReviewAlreadyExistsException(answerId);
    }

    OpenTaskReview review = new OpenTaskReview();
    review.setAnswer(answer);
    review.setReviewer(reviewer);
    review.setScore(request.score());
    review.setComment(normalizeComment(request.comment()));
    review.setReviewedAt(Instant.now());

    OpenTaskReview savedReview = reviewRepository.save(review);

    log.info("Review created: reviewId={}, answerId={}, reviewerId={}",
        savedReview.getId(),
        answerId,
        reviewer.getId()
    );

    return ReviewResponse.from(savedReview);
  }

  @Transactional
  public ReviewResponse update(Long answerId, ReviewRequest request, User reviewer) {
    validateReviewer(reviewer);

    OpenTaskReview review = reviewRepository.findByAnswerId(answerId)
        .orElseThrow(() -> {
          log.warn("Review not found for update: answerId={}", answerId);
          return new ReviewNotFoundException(answerId);
        });

    validateReview(review.getAnswer(), request.score());

    review.setScore(request.score());
    review.setComment(normalizeComment(request.comment()));
    review.setReviewer(reviewer);
    review.setReviewedAt(Instant.now());

    log.info("Review updated: reviewId={}, answerId={}, reviewerId={}",
        review.getId(),
        answerId,
        reviewer.getId()
    );

    return ReviewResponse.from(review);
  }

  @Transactional(readOnly = true)
  public ReviewResponse getByAnswerId(Long answerId) {

    OpenTaskReview review = reviewRepository.findByAnswerId(answerId)
        .orElseThrow(() -> {
          log.warn("Review not found: answerId={}", answerId);
          return new ReviewNotFoundException(answerId);
        });

    return ReviewResponse.from(review);
  }

  private Map<Long, OpenTaskReview> getReviewsByAnswerId(List<Long> answerIds) {
    if (answerIds.isEmpty()) {
      return Map.of();
    }

    return reviewRepository.findAllByAnswerIdIn(answerIds).stream()
        .collect(Collectors.toMap(review -> review.getAnswer().getId(),
            Function.identity()));
  }

  private void validateReviewer(User reviewer) {
    if (reviewer == null || reviewer.getRole() != Role.ADMIN) {
      throw new AccessDeniedException(
          "Only administrators can review answers"
      );
    }
  }

  private void validateReview(OpenTaskAnswer answer, Integer score) {
    if (answer.getStatus() != AnswerStatus.SUBMITTED) {
      log.warn("Review rejected because answer is not submitted: answerId={}, status={}",
          answer.getId(),
          answer.getStatus()
      );

      throw new ReviewValidationException("Only submitted answers can be reviewed");
    }

    if (score == null) {
      throw new ReviewValidationException("Score is required");
    }

    Integer maxScore = answer
        .getCandidateTaskAssignment()
        .getOpenTask()
        .getMaxScore();

    if (score < 0 || score > maxScore) {
      log.warn("Review score is out of range: answerId={}, score={}, maxScore={}",
          answer.getId(),
          score,
          maxScore
      );

      throw new ReviewValidationException("Score must be between 0 and " + maxScore);
    }
  }

  private String normalizeComment(String comment) {
    if (comment == null || comment.isBlank()) {
      return null;
    }

    return comment.trim();
  }
}

