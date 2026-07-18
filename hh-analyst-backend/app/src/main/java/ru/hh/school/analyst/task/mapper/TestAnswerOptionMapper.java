package ru.hh.school.analyst.task.mapper;

import org.springframework.stereotype.Component;
import ru.hh.school.analyst.task.dto.testAnswerOption.TestAnswerOptionResponse;
import ru.hh.school.analyst.task.entity.TestAnswerOption;

import java.util.List;

@Component
public class TestAnswerOptionMapper {
  private TestAnswerOptionResponse map(TestAnswerOption option) {
    return new TestAnswerOptionResponse(
        option.getId(),
        option.getText(),
        option.isCorrect()
    );
  }

  public List<TestAnswerOptionResponse> toList(List<TestAnswerOption> options) {
    return options.stream().map(this::map).toList();
  }
}
