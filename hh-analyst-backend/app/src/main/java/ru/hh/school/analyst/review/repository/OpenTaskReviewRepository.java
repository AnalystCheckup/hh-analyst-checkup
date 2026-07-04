package ru.hh.school.analyst.review.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import ru.hh.school.analyst.review.entity.OpenTaskReview;

import java.util.Optional;

public interface OpenTaskReviewRepository extends JpaRepository<OpenTaskReview, Long> {

  Optional<OpenTaskReview> findByAnswerId(Long answerId);

  boolean existsByAnswerId(Long answerId);
}
