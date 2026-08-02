package ru.hh.school.analyst.review.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import ru.hh.school.analyst.review.entity.TestReview;

public interface TestReviewRepository extends JpaRepository<TestReview, Long> {
}
