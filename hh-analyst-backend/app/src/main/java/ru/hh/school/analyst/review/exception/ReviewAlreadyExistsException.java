package ru.hh.school.analyst.review.exception;

public class ReviewAlreadyExistsException extends RuntimeException {
  public ReviewAlreadyExistsException(Long answerId) {
    super("Review already exists for answer: " + answerId);
  }
}
