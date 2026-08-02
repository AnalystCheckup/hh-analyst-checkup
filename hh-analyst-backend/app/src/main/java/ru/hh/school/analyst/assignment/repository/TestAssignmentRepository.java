package ru.hh.school.analyst.assignment.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import ru.hh.school.analyst.assignment.entity.TestAssignment;
import ru.hh.school.analyst.assignment.entity.TestAssignmentStatus;

import java.util.List;
import java.util.Optional;

public interface TestAssignmentRepository extends JpaRepository<TestAssignment, Long> {
  boolean existsByAccountUserId(Long accountUserId);

  List<TestAssignment> findAllByAccountUserId(Long id);

  Optional<TestAssignment> findByIdAndAccountUserId(Long id, Long accountId);

  @Query("""
    select distinct ta
    from TestAssignment ta
    join fetch ta.tasks tta
    join fetch tta.testTask tt
    join fetch tta.answer ans
    where ta.status = :status
      and ta.accountUser.id = :userId
      and not exists (
          select tr.id
          from TestReview tr
          where tr.testAssignment = ta
      )
    """)
  List<TestAssignment> findAllWithoutReviewByStatusAndUserId(
      @Param("status") TestAssignmentStatus status,
      @Param("userId") Long userId
  );
}
