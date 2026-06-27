package ru.hh.school.analyst.review.service;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import ru.hh.school.analyst.candidate.entity.User;
import ru.hh.school.analyst.review.dto.ReviewRequest;
import ru.hh.school.analyst.review.dto.ReviewResponse;
import ru.hh.school.analyst.review.entity.OpenTaskReview;
import ru.hh.school.analyst.review.exception.ReviewAlreadyExistsException;
import ru.hh.school.analyst.review.exception.ReviewNotFoundException;
import ru.hh.school.analyst.review.exception.ReviewValidationException;
import ru.hh.school.analyst.review.repository.OpenTaskReviewRepository;
import ru.hh.school.analyst.submission.entity.AnswerStatus;
import ru.hh.school.analyst.submission.entity.OpenTaskAnswer;
import ru.hh.school.analyst.submission.exception.OpenTaskAnswerNotFoundException;
import ru.hh.school.analyst.submission.repository.OpenTaskAnswerRepository;

import java.time.Instant;


@Service
public class OpenTaskReviewService {

  private static final Logger log = LoggerFactory.getLogger(OpenTaskReviewService.class);

  private final OpenTaskReviewRepository reviewRepo;
  private final OpenTaskAnswerRepository answerRepo;

  public OpenTaskReviewService(OpenTaskReviewRepository reviewRepo,
                               OpenTaskAnswerRepository answerRepo) {
    this.reviewRepo = reviewRepo;
    this.answerRepo = answerRepo;
  }

  @Transactional
  public ReviewResponse create(Long answerId, ReviewRequest req, User reviewer) {

    OpenTaskAnswer answer = answerRepo.findById(answerId)
        .orElseThrow(() -> {
          log.warn("OpenTaskAnswer not found: {}", answerId);
          return new OpenTaskAnswerNotFoundException(answerId);
        });

    validate(answer, req.score());

    if (reviewRepo.existsByAnswerId(answerId)) {
      log.warn("Review already exists: answerId={}", answerId);
      throw new ReviewAlreadyExistsException(answerId);
    }

    OpenTaskReview review = new OpenTaskReview();
    review.setAnswer(answer);
    review.setReviewer(reviewer);
    review.setScore(req.score());
    review.setComment(req.comment());
    review.setReviewedAt(Instant.now());

    OpenTaskReview saved = reviewRepo.save(review);

    log.info("Review created successfully: reviewId={}, answerId={}", saved.getId(), answerId);

    return ReviewResponse.from(saved);
  }

  @Transactional
  public ReviewResponse update(Long answerId, ReviewRequest req, User reviewer) {

    OpenTaskReview review = reviewRepo.findByAnswerId(answerId)
        .orElseThrow(() -> {
          log.warn("Review not found for update: answerId={}", answerId);
          return new ReviewNotFoundException(answerId);
        });

    validate(review.getAnswer(), req.score());

    review.setScore(req.score());
    review.setComment(req.comment());
    review.setReviewer(reviewer);
    review.setReviewedAt(Instant.now());

    log.info("Review updated: reviewId={}, answerId={}", review.getId(), answerId);

    return ReviewResponse.from(review);
  }

  @Transactional(readOnly = true)
  public ReviewResponse getByAnswerId(Long answerId) {

    OpenTaskReview review = reviewRepo.findByAnswerId(answerId)
        .orElseThrow(() -> {
          log.warn("Review not found: answerId={}", answerId);
          return new ReviewNotFoundException(answerId);
        });

    return ReviewResponse.from(review);
  }

  private void validate(OpenTaskAnswer answer, Integer score) {

    if (answer.getStatus() != AnswerStatus.SUBMITTED) {
      log.warn("Validation failed: answer not submitted, answerId={}", answer.getId());
      throw new ReviewValidationException("Answer is not submitted");
    }

    if (score < 0 || score > answer.getOpenTask().getMaxScore()) {
      log.warn("Validation failed: score out of range, score={}, answerId={}", score, answer.getId());
      throw new ReviewValidationException("Score out of range");
    }
  }
}
