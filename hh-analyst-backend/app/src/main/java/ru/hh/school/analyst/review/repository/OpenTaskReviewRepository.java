package ru.hh.school.analyst.review.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import ru.hh.school.analyst.review.entity.OpenTaskReview;

import java.util.List;
import java.util.Optional;

public interface OpenTaskReviewRepository extends JpaRepository<OpenTaskReview, Long> {

  Optional<OpenTaskReview> findByAnswerId(Long answerId);

  boolean existsByAnswerId(Long answerId);

  @Query("""
      SELECT r.answer.accountUser.id AS userId, COALESCE(SUM(r.score), 0) AS totalScore
      FROM OpenTaskReview r
      GROUP BY r.answer.accountUser.id
      """)
  List<CandidateScoreProjection> sumScoresByCandidate();
}
