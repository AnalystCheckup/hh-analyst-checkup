package ru.hh.school.analyst.assignment.mapper;

import org.springframework.stereotype.Component;
import ru.hh.school.analyst.assignment.dto.AssignmentTestTaskResponse;
import ru.hh.school.analyst.assignment.entity.TestTaskAssignment;
import ru.hh.school.analyst.task.mapper.TestTaskMapper;

import java.util.Set;

@Component
public class TestTaskAssignmentMapper {
  private final TestTaskMapper testTaskMapper;

  public TestTaskAssignmentMapper(TestTaskMapper testTaskMapper) {
    this.testTaskMapper = testTaskMapper;
  }

  public AssignmentTestTaskResponse toResponse(TestTaskAssignment assignment, Set<Long> selectedOptionIds) {
    return new AssignmentTestTaskResponse(
        assignment.getId(),
        testTaskMapper.toResponseForCandidate(assignment.getTestTask()),
        selectedOptionIds
    );
  }
}
