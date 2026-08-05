package ru.hh.school.analyst.task.mapper;

import org.springframework.stereotype.Component;
import ru.hh.school.analyst.task.dto.testAnswerOption.TestAnswerOptionForCandidateResponse;
import ru.hh.school.analyst.task.dto.testAnswerOption.TestAnswerOptionResponse;
import ru.hh.school.analyst.task.entity.TestAnswerOption;

import java.util.List;
import java.util.Set;

@Component
public class TestAnswerOptionMapper {
  private TestAnswerOptionResponse map(TestAnswerOption option) {
    return new TestAnswerOptionResponse(
        option.getId(),
        option.getText(),
        option.isCorrect()
    );
  }

  private TestAnswerOptionForCandidateResponse mapForCandidate(TestAnswerOption option) {
    return new TestAnswerOptionForCandidateResponse(
        option.getId(),
        option.getText()
    );
  }

  public List<TestAnswerOptionResponse> toList(List<TestAnswerOption> options) {
    return options.stream().map(this::map).toList();
  }

  public List<TestAnswerOptionForCandidateResponse> toListForCandidate(List<TestAnswerOption> options) {
    return options.stream().map(this::mapForCandidate).toList();
  }
}
