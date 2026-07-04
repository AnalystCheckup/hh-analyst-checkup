package ru.hh.school.analyst.review.repository;

import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import ru.hh.school.analyst.review.entity.OpenTaskReview;

import java.util.Collection;
import java.util.List;
import java.util.Optional;

public interface OpenTaskReviewRepository extends JpaRepository<OpenTaskReview, Long> {

  Optional<OpenTaskReview> findByAnswerId(Long answerId);

  boolean existsByAnswerId(Long answerId);

  @EntityGraph(attributePaths = {"answer", "reviewer"})
  List<OpenTaskReview> findAllByAnswerIdIn(Collection<Long> answerIds);
}
