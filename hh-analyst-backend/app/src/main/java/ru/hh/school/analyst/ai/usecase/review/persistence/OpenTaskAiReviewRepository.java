package ru.hh.school.analyst.ai.usecase.review.persistence;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface OpenTaskAiReviewRepository extends JpaRepository<OpenTaskAiReview, Long> {

  Optional<OpenTaskAiReview> findByAnswerId(Long answerId);

  /**
   * Проверяется перед обращением к модели: вердикт закрепляется за ответом навсегда, поэтому
   * повторная проверка не только бессмысленна, но и потратила бы дефицитную квоту впустую.
   */
  boolean existsByAnswerId(Long answerId);
}
