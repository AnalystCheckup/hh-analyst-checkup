package ru.hh.school.analyst.submission.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import ru.hh.school.analyst.submission.entity.AnswerStatus;
import ru.hh.school.analyst.submission.entity.OpenTaskAnswer;

import java.util.List;
import java.util.Optional;

@Repository
public interface OpenTaskAnswerRepository extends JpaRepository<OpenTaskAnswer, Long> {
//  Integer countByOpenTaskIdAndAccountUserId(Long openTaskId, Long userId);

  boolean existsByCandidateTaskAssignmentId(Long assignmentId);

  Optional<OpenTaskAnswer> findByCandidateTaskAssignmentId(Long assignmentId);

  List<OpenTaskAnswer> findAllByCandidateTaskAssignmentAccountUserIdAndStatus(Long userId, AnswerStatus status);

  @Query("""
      SELECT answer
      FROM OpenTaskAnswer answer
      WHERE (:userId IS NULL OR answer.candidateTaskAssignment.accountUser.id = :userId)
        AND (:openTaskId IS NULL OR answer.candidateTaskAssignment.openTask.id = :openTaskId)
        AND (:status IS NULL OR answer.status = :status)
      """)
  List<OpenTaskAnswer> findByFilters(
      @Param("userId") Long userId,
      @Param("openTaskId") Long openTaskId,
      @Param("status") AnswerStatus status
  );
}
