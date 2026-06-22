package ru.hh.school.analyst.review.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import ru.hh.school.analyst.review.entity.OpenTaskReview;
import ru.hh.school.analyst.submission.entity.OpenTaskAnswer;

import java.util.Optional;

@Repository
public interface OpenTaskReviewRepository extends JpaRepository<OpenTaskReview, Long> {

  Optional<OpenTaskReview> findByOpenTaskAnswer(OpenTaskAnswer openTaskAnswer);

  boolean existsByOpenTaskAnswer(OpenTaskAnswer openTaskAnswer);
}
