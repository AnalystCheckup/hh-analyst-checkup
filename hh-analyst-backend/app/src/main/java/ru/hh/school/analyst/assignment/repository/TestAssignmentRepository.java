package ru.hh.school.analyst.assignment.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import ru.hh.school.analyst.assignment.entity.TestAssignment;
import ru.hh.school.analyst.assignment.entity.TestAssignmentStatus;

import java.time.Instant;
import java.util.List;
import java.util.Optional;

public interface TestAssignmentRepository extends JpaRepository<TestAssignment, Long> {
  boolean existsByAccountUserId(Long accountUserId);

  List<TestAssignment> findAllByAccountUserId(Long id);

  Optional<TestAssignment> findByIdAndAccountUserId(Long id, Long accountId);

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
}
