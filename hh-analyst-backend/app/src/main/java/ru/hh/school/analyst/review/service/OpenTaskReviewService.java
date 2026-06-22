package ru.hh.school.analyst.review.service;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import ru.hh.school.analyst.candidate.entity.User;
import ru.hh.school.analyst.review.dto.OpenTaskAnswerDetailsResponse;
import ru.hh.school.analyst.review.dto.OpenTaskAnswerShortResponse;
import ru.hh.school.analyst.review.dto.OpenTaskReviewResponse;
import ru.hh.school.analyst.review.dto.ReviewOpenTaskAnswerRequest;
import ru.hh.school.analyst.review.entity.OpenTaskReview;
import ru.hh.school.analyst.review.exception.OpenTaskAnswerNotFoundException;
import ru.hh.school.analyst.review.exception.OpenTaskReviewValidationException;
import ru.hh.school.analyst.review.repository.OpenTaskReviewRepository;
import ru.hh.school.analyst.submission.entity.AnswerStatus;
import ru.hh.school.analyst.submission.entity.OpenTaskAnswer;
import ru.hh.school.analyst.submission.repository.OpenTaskAnswerRepository;

import java.util.List;

@Service
public class OpenTaskReviewService {

  private final OpenTaskAnswerRepository openTaskAnswerRepository;
  private final OpenTaskReviewRepository openTaskReviewRepository;

  public OpenTaskReviewService(
      OpenTaskAnswerRepository openTaskAnswerRepository,
      OpenTaskReviewRepository openTaskReviewRepository
  ) {
    this.openTaskAnswerRepository = openTaskAnswerRepository;
    this.openTaskReviewRepository = openTaskReviewRepository;
  }

  @Transactional(readOnly = true)
  public List<OpenTaskAnswerShortResponse> getSubmittedAnswers() {
    return openTaskAnswerRepository.findAllByStatusOrderBySubmittedAtDesc(AnswerStatus.SUBMITTED)
        .stream()
        .map(OpenTaskAnswerShortResponse::from)
        .toList();
  }

  @Transactional(readOnly = true)
  public OpenTaskAnswerDetailsResponse getAnswerById(Long answerId) {
    OpenTaskAnswer answer = findAnswerOrThrow(answerId);
    OpenTaskReview review = openTaskReviewRepository.findByOpenTaskAnswer(answer).orElse(null);

    return OpenTaskAnswerDetailsResponse.from(answer, review);
  }

  @Transactional
  public OpenTaskReviewResponse reviewAnswer(Long answerId, ReviewOpenTaskAnswerRequest request, User reviewer) {
    OpenTaskAnswer answer = findAnswerOrThrow(answerId);

    validateAnswerCanBeReviewed(answer);
    validateScore(answer, request.score());

    if (openTaskReviewRepository.existsByOpenTaskAnswer(answer)) {
      throw new OpenTaskReviewValidationException("Open task answer has already been reviewed");
    }

    OpenTaskReview review = new OpenTaskReview(answer, reviewer, request.score(), request.comment());
    OpenTaskReview savedReview = openTaskReviewRepository.save(review);
    return OpenTaskReviewResponse.from(savedReview);
  }

  @Transactional
  public OpenTaskReviewResponse updateReview(Long answerId, ReviewOpenTaskAnswerRequest request, User reviewer) {
    OpenTaskAnswer answer = findAnswerOrThrow(answerId);

    validateAnswerCanBeReviewed(answer);
    validateScore(answer, request.score());

    OpenTaskReview review = openTaskReviewRepository.findByOpenTaskAnswer(answer)
        .orElseThrow(() -> new OpenTaskReviewValidationException("Open task review was not found"));

    review.update(reviewer, request.score(), request.comment());
    return OpenTaskReviewResponse.from(review);
  }

  private OpenTaskAnswer findAnswerOrThrow(Long answerId) {
    return openTaskAnswerRepository.findById(answerId)
        .orElseThrow(() -> new OpenTaskAnswerNotFoundException(answerId));
  }

  private void validateAnswerCanBeReviewed(OpenTaskAnswer answer) {
    if (answer.getStatus() != AnswerStatus.SUBMITTED) {
      throw new OpenTaskReviewValidationException("Only submitted open task answers can be reviewed");
    }
  }

  private void validateScore(OpenTaskAnswer answer, Integer score) {
    Integer maxScore = answer.getOpenTask().getMaxScore();

    if (score > maxScore) {
      throw new OpenTaskReviewValidationException("Score must not exceed open task maximum score");
    }
  }
}
