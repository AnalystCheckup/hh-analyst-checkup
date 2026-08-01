package ru.hh.school.analyst.assignment.repository;

import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import ru.hh.school.analyst.assignment.entity.TestTaskAssignment;

import java.util.List;
import java.util.Optional;

public interface TestAssignmentTaskRepository extends JpaRepository<TestTaskAssignment, Long> {

  @EntityGraph(attributePaths = {"testAssignment", "testTask"})
  Optional<TestTaskAssignment> findByIdAndTestAssignmentAccountUserId(Long id, Long accountUserId);

  @EntityGraph(attributePaths = "testTask")
  List<TestTaskAssignment> findAllByTestAssignmentId(Long testAssignmentId);
}
