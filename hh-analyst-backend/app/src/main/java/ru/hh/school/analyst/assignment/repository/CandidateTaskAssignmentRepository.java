package ru.hh.school.analyst.assignment.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import ru.hh.school.analyst.assignment.entity.CandidateTaskAssignment;

import java.util.List;
import java.util.Optional;

@Repository
public interface CandidateTaskAssignmentRepository extends JpaRepository<CandidateTaskAssignment, Long> {

  boolean existsByAccountUserId(Long accountUserId);

  Optional<CandidateTaskAssignment> findByAccountUserIdAndOpenTaskId(Long accountUserId, Long openTaskId);

  boolean existsByOpenTaskId(Long openTaskId);

  long countByAccountUserId(Long accountUserId);

  List<CandidateTaskAssignment> findAllByAccountUserId(Long accountUserId);

  Optional<CandidateTaskAssignment> findByIdAndAccountUserId(Long assignmentId, Long accountUserId);

  @Query("""
      SELECT assignment
      FROM CandidateTaskAssignment assignment
      JOIN FETCH assignment.openTask task
      WHERE assignment.accountUser.id = :candidateId
      ORDER BY assignment.id
      """)
  List<CandidateTaskAssignment> findAllForSelectionCalculation(
      @Param("candidateId") Long candidateId
  );
}
