package ru.hh.school.analyst.assignment.mapper;

import org.springframework.stereotype.Component;
import ru.hh.school.analyst.assignment.dto.AssignmentTestResponse;
import ru.hh.school.analyst.assignment.dto.AssignmentTestShortResponse;
import ru.hh.school.analyst.assignment.entity.TestAssignment;

import java.util.Map;
import java.util.Set;

@Component
public class TestAssignmentMapper {
  private final TestTaskAssignmentMapper testTaskAssignmentMapper;

  public TestAssignmentMapper(TestTaskAssignmentMapper testTaskAssignmentMapper) {
    this.testTaskAssignmentMapper = testTaskAssignmentMapper;
  }

  public AssignmentTestShortResponse toShortResponse(TestAssignment testAssignment) {
    return new AssignmentTestShortResponse(
        testAssignment.getId(),
        testAssignment.getTasks().size(),
        testAssignment.getDurationMinutes(),
        testAssignment.getStatus(),
        testAssignment.getStartedAt(),
        testAssignment.getExpiresAt()
    );
  }

  public AssignmentTestResponse toResponse(TestAssignment testAssignment, Map<Long, Set<Long>> selectedOptionsByAssignment) {
    return new AssignmentTestResponse(
        testAssignment.getId(),
        testAssignment.getDurationMinutes(),
        testAssignment.getStatus(),
        testAssignment.getStartedAt(),
        testAssignment.getExpiresAt(),
        testAssignment.getTasks().stream()
            .map(task -> testTaskAssignmentMapper.toResponse(
                task,
                selectedOptionsByAssignment.getOrDefault(task.getId(), Set.of())
            ))
            .toList()
    );
  }
}
