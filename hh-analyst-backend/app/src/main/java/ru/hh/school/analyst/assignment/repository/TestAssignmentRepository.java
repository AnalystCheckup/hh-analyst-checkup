package ru.hh.school.analyst.assignment.repository;

import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import ru.hh.school.analyst.assignment.entity.TestAssignment;
import ru.hh.school.analyst.assignment.entity.TestAssignmentStatus;

import java.time.Instant;
import java.util.Collection;
import java.util.List;
import java.util.Optional;

public interface TestAssignmentRepository extends JpaRepository<TestAssignment, Long> {

  boolean existsByAccountUserId(Long accountUserId);

  boolean existsByAccountUserIdAndStatus(Long accountUserId, TestAssignmentStatus status);

  List<TestAssignment> findAllByAccountUserId(Long id);

  List<TestAssignment> findAllByAccountUserIdAndStatusIn(Long accountUserId, Collection<TestAssignmentStatus> statuses);

  @EntityGraph(attributePaths = {"tasks"})
  Optional<TestAssignment> findByIdAndAccountUserId(Long id, Long accountId);

  @EntityGraph(attributePaths = "tasks")
  @Query("""
      SELECT assignment
      FROM TestAssignment assignment
      WHERE assignment.id = :assignmentId
      """)
  Optional<TestAssignment> findByIdWithTasks(@Param("assignmentId") Long assignmentId);

  @EntityGraph(attributePaths = {"tasks", "accountUser"})
  Optional<TestAssignment> findByAccountUserIdAndStatusIn(Long accountUserId, Collection<TestAssignmentStatus> statuses);

  @Query("""
      SELECT assignment.id
      FROM TestAssignment assignment
      WHERE assignment.status = :status
        AND assignment.expiresAt IS NOT NULL
        AND assignment.expiresAt <= :now
      ORDER BY assignment.id
      """)
  List<Long> findIdsByStatusAndExpiresAtLessThanEqual(
      @Param("status") TestAssignmentStatus status,
      @Param("now") Instant now
  );

  @Query("""
      SELECT assignment.accountUser.id
      FROM TestAssignment assignment
      WHERE assignment.id = :assignmentId
      """)
  Optional<Long> findAccountUserIdById(
      @Param("assignmentId") Long assignmentId
  );

  @Query("""
      select distinct ta
      from TestAssignment ta
      join fetch ta.tasks tta
      join fetch tta.testTask tt
      left join fetch tta.answer ans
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

  @EntityGraph(attributePaths = {"tasks", "tasks.testTask"})
  List<TestAssignment> findAllByAccountUserIdAndStatus(Long accountUserId, TestAssignmentStatus status);
}
