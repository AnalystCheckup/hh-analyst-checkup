package ru.hh.school.analyst.submission.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import ru.hh.school.analyst.submission.entity.TestTaskAnswer;

import java.util.Optional;

@Repository
public interface TestTaskAnswerRepository extends JpaRepository<TestTaskAnswer, Long> {

  Optional<TestTaskAnswer> findByTestTaskAssignmentId(Long testTaskAssignmentId);

  boolean existsByTestTaskAssignmentId(Long testTaskAssignmentId);
}
