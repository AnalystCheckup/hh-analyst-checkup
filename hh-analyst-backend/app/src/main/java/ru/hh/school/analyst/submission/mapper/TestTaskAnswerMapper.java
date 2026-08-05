package ru.hh.school.analyst.submission.mapper;

import org.springframework.stereotype.Component;
import ru.hh.school.analyst.submission.dto.TestTaskAnswerResponse;
import ru.hh.school.analyst.submission.entity.TestTaskAnswer;
import ru.hh.school.analyst.task.entity.TestAnswerOption;

import java.util.stream.Collectors;

@Component
public class TestTaskAnswerMapper {

  public TestTaskAnswerResponse toResponse(TestTaskAnswer answer) {
    return new TestTaskAnswerResponse(
        answer.getId(),
        answer.getTestTaskAssignment().getId(),
        answer.getSelectedOptions().stream()
            .map(TestAnswerOption::getId)
            .collect(Collectors.toUnmodifiableSet()),
        answer.getCreatedAt(),
        answer.getUpdatedAt()
    );
  }
}
