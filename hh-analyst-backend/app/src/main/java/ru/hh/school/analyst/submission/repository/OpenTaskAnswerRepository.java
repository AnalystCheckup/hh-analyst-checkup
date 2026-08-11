package ru.hh.school.analyst.submission.repository;

import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import ru.hh.school.analyst.submission.entity.AnswerStatus;
import ru.hh.school.analyst.submission.entity.OpenTaskAnswer;

import java.util.Collection;
import java.util.List;
import java.util.Optional;

@Repository
public interface OpenTaskAnswerRepository extends JpaRepository<OpenTaskAnswer, Long> {

  boolean existsByCandidateTaskAssignmentId(Long assignmentId);

  long countByCandidateTaskAssignmentAccountUserIdAndStatus(Long accountUserId, AnswerStatus status);

  Optional<OpenTaskAnswer> findByCandidateTaskAssignmentIdAndStatusIn(Long candidateTaskAssignmentId, List<AnswerStatus> statuses);

  Optional<OpenTaskAnswer> findByCandidateTaskAssignmentId(Long assignmentId);

  @EntityGraph(attributePaths = "candidateTaskAssignment")
  List<OpenTaskAnswer> findAllByCandidateTaskAssignmentIdInAndStatus(Collection<Long> assignmentIds, AnswerStatus status);

  @Query("""
      SELECT answer
      FROM OpenTaskAnswer answer
      JOIN FETCH answer.candidateTaskAssignment assignment
      JOIN FETCH assignment.accountUser candidate
      JOIN FETCH assignment.openTask task
      WHERE candidate.id = :candidateId
        AND answer.status = :status
      ORDER BY answer.submittedAt ASC, answer.id ASC
      """)
  List<OpenTaskAnswer> findAllByUserIdAndStatus(
      @Param("candidateId") Long candidateId,
      @Param("status") AnswerStatus status
  );
}
