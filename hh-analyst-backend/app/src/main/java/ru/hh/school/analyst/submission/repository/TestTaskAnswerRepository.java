package ru.hh.school.analyst.submission.repository;

import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import ru.hh.school.analyst.submission.entity.TestTaskAnswer;

import java.util.List;
import java.util.Optional;

@Repository
public interface TestTaskAnswerRepository extends JpaRepository<TestTaskAnswer, Long> {

  @EntityGraph(attributePaths = "selectedOptions")
  Optional<TestTaskAnswer> findByTestTaskAssignmentId(Long testTaskAssignmentId);

  boolean existsByTestTaskAssignmentId(Long testTaskAssignmentId);

  @EntityGraph(attributePaths = {"selectedOptions", "testTaskAssignment"})
  List<TestTaskAnswer> findAllByTestTaskAssignmentTestAssignmentId(Long testAssignmentId);
}
