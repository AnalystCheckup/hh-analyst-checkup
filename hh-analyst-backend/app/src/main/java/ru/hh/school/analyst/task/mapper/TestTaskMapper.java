package ru.hh.school.analyst.task.mapper;

import org.springframework.stereotype.Component;
import ru.hh.school.analyst.task.dto.testTask.TestTaskForCandidateResponse;
import ru.hh.school.analyst.task.dto.testTask.TestTaskListResponse;
import ru.hh.school.analyst.task.dto.testTask.TestTaskResponse;
import ru.hh.school.analyst.task.dto.testTask.TestTaskShortResponse;
import ru.hh.school.analyst.task.entity.TestTask;

import java.util.List;

@Component
public class TestTaskMapper {
  private final TestAnswerOptionMapper testAnswerOptionMapper;

  public TestTaskMapper(TestAnswerOptionMapper testAnswerOptionMapper) {
    this.testAnswerOptionMapper = testAnswerOptionMapper;
  }

  private TestTaskShortResponse toShortResponse(TestTask task) {
    return new TestTaskShortResponse(
        task.getId(),
        task.getTitle(),
        task.isMultiple(),
        task.getScore(),
        task.getStatus(),
        task.getCreatedAt(),
        task.getUpdatedAt(),
        task.getPublishedAt(),
        task.getArchivedAt()
    );
  }

  public TestTaskResponse toResponse(TestTask task) {
    return new TestTaskResponse(
        task.getId(),
        task.getTitle(),
        task.isMultiple(),
        task.getScore(),
        task.getStatus(),
        task.getCreatedAt(),
        task.getUpdatedAt(),
        task.getPublishedAt(),
        task.getArchivedAt(),
        testAnswerOptionMapper.toList(task.getAnswerOptions())
    );
  }

  public TestTaskForCandidateResponse toResponseForCandidate(TestTask task) {
    return new TestTaskForCandidateResponse(
        task.getId(),
        task.getTitle(),
        task.isMultiple(),
        task.getScore(),
        testAnswerOptionMapper.toListForCandidate(task.getAnswerOptions())
    );
  }

  public TestTaskListResponse toListResponse(List<TestTask> tasks) {
    return new TestTaskListResponse(tasks.stream().map(this::toShortResponse).toList());
  }
}
