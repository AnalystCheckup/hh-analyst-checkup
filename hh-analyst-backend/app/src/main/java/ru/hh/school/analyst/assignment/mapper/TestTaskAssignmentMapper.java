package ru.hh.school.analyst.assignment.mapper;

import org.springframework.stereotype.Component;
import ru.hh.school.analyst.assignment.dto.AssignmentTestTaskResponse;
import ru.hh.school.analyst.assignment.entity.TestTaskAssignment;
import ru.hh.school.analyst.task.mapper.TestTaskMapper;

@Component
public class TestTaskAssignmentMapper {
  private final TestTaskMapper testTaskMapper;

  public TestTaskAssignmentMapper(TestTaskMapper testTaskMapper) {
    this.testTaskMapper = testTaskMapper;
  }

  public AssignmentTestTaskResponse toResponse(TestTaskAssignment testTaskAssignment) {
    return new AssignmentTestTaskResponse(
        testTaskAssignment.getId(),
        testTaskMapper.toResponseForCandidate(testTaskAssignment.getTestTask())
    );
  }
}
