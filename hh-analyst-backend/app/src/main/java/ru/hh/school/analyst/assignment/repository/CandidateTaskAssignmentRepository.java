package ru.hh.school.analyst.assignment.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import ru.hh.school.analyst.assignment.entity.CandidateTaskAssignment;
import ru.hh.school.analyst.candidate.entity.User;
import ru.hh.school.analyst.task.entity.OpenTask;

import java.util.List;

@Repository
public interface CandidateTaskAssignmentRepository extends JpaRepository<CandidateTaskAssignment, Long> {

  List<CandidateTaskAssignment> findAllByAccountUser(User accountUser);

  List<CandidateTaskAssignment> findAllByOpenTask(OpenTask openTask);
}
