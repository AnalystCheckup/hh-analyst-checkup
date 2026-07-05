package ru.hh.school.analyst.assignment.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import ru.hh.school.analyst.assignment.entity.CandidateTaskAssignment;
import java.util.List;
import java.util.Optional;

@Repository
public interface CandidateTaskAssignmentRepository extends JpaRepository<CandidateTaskAssignment, Long> {

  boolean existsByAccountUserId(Long accountUserId);

  boolean existsByAccountUserIdAndOpenTaskId(Long accountUserId, Long openTaskId);

  List<CandidateTaskAssignment> findAllByAccountUserId(Long accountUserId);

  List<CandidateTaskAssignment> findAllByOpenTaskId(Long openTaskId);

  Optional<CandidateTaskAssignment> findByIdAndAccountUserId(Long assignmentId, Long accountUserId);
}
