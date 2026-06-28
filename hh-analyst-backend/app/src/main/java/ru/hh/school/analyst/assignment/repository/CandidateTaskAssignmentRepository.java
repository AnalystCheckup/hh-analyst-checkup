package ru.hh.school.analyst.assignment.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import ru.hh.school.analyst.assignment.entity.CandidateTaskAssignment;
import java.util.List;

@Repository
public interface CandidateTaskAssignmentRepository extends JpaRepository<CandidateTaskAssignment, Long> {

  boolean existsByAccountUserId(Long accountUserId);

  List<CandidateTaskAssignment> findAllByAccountUserId(Long accountUserId);

  List<CandidateTaskAssignment> findAllByOpenTaskId(Long openTaskId);
}
