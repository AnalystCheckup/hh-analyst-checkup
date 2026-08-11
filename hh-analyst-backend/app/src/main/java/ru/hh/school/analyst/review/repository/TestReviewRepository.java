package ru.hh.school.analyst.review.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import ru.hh.school.analyst.review.entity.TestReview;

import java.util.Collection;
import java.util.List;

public interface TestReviewRepository extends JpaRepository<TestReview, Long> {

  List<TestReview> findAllByTestAssignmentIdIn(Collection<Long> testAssignmentIds);
}
