package ru.hh.school.analyst.review.exception;

public class ReviewNotFoundException extends RuntimeException {
  public ReviewNotFoundException(Long answerId) {
    super("Review not found for answer: " + answerId);
  }
}
