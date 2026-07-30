package ru.hh.school.analyst.assignment.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import ru.hh.school.analyst.assignment.entity.TestTaskAssignment;

public interface TestAssignmentTaskRepository extends JpaRepository<TestTaskAssignment, Long> {
}
