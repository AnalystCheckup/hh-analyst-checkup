package ru.hh.school.analyst.assignment.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import ru.hh.school.analyst.assignment.entity.TestAssignment;
import ru.hh.school.analyst.assignment.entity.TestAssignmentStatus;

import java.util.Collection;
import java.util.List;
import java.util.Optional;

public interface TestAssignmentRepository extends JpaRepository<TestAssignment, Long> {
  boolean existsByAccountUserId(Long accountUserId);

  List<TestAssignment> findAllByAccountUserId(Long id);

  Optional<TestAssignment> findByIdAndAccountUserId(Long id, Long accountId);
}
