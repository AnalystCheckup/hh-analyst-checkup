package ru.hh.school.analyst.submission.service;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import ru.hh.school.analyst.assignment.entity.TestAssignment;
import ru.hh.school.analyst.assignment.entity.TestAssignmentStatus;
import ru.hh.school.analyst.assignment.entity.TestTaskAssignment;
import ru.hh.school.analyst.assignment.exception.CandidateTaskAssignmentNotFoundException;
import ru.hh.school.analyst.assignment.repository.TestAssignmentTaskRepository;
import ru.hh.school.analyst.candidate.repository.UserRepository;
import ru.hh.school.analyst.submission.dto.TestTaskAnswerRequest;
import ru.hh.school.analyst.submission.dto.TestTaskAnswerResponse;
import ru.hh.school.analyst.submission.entity.TestTaskAnswer;
import ru.hh.school.analyst.submission.exception.BusinessRuleSubmissionViolationException;
import ru.hh.school.analyst.submission.mapper.TestTaskAnswerMapper;
import ru.hh.school.analyst.submission.repository.TestTaskAnswerRepository;
import ru.hh.school.analyst.task.entity.TestAnswerOption;
import ru.hh.school.analyst.task.entity.TestTask;
import ru.hh.school.analyst.task.exception.TestAnswerOptionNotFoundException;
import ru.hh.school.analyst.task.repository.TestAnswerOptionRepository;

import java.time.Instant;
import java.util.HashSet;
import java.util.List;
import java.util.Set;

@Service
public class TestTaskAnswerService {

  private static final Logger log = LoggerFactory.getLogger(TestTaskAnswerService.class);

  private final TestTaskAnswerRepository answerRepository;
  private final TestAssignmentTaskRepository assignmentTaskRepository;
  private final TestAnswerOptionRepository answerOptionRepository;
  private final UserRepository userRepository;
  private final TestTaskAnswerMapper answerMapper;

  public TestTaskAnswerService(TestTaskAnswerRepository answerRepository, TestAssignmentTaskRepository assignmentTaskRepository, TestAnswerOptionRepository answerOptionRepository, UserRepository userRepository, TestTaskAnswerMapper answerMapper) {
    this.answerRepository = answerRepository;
    this.assignmentTaskRepository = assignmentTaskRepository;
    this.answerOptionRepository = answerOptionRepository;
    this.userRepository = userRepository;
    this.answerMapper = answerMapper;
  }

  @Transactional
  public TestTaskAnswerResponse save(TestTaskAnswerRequest request, Long userId) {
    userRepository.acquireLock(userId);

    TestTaskAssignment assignment = assignmentTaskRepository
        .findByIdAndTestAssignmentAccountUserId(
            request.testTaskAssignmentId(),
            userId
        )
        .orElseThrow(() -> new CandidateTaskAssignmentNotFoundException(
            request.testTaskAssignmentId()
            )
        );

    validateTestIsAvailable(assignment.getTestAssignment());

    TestTask task = assignment.getTestTask();
    validateSelectedOptionsCount(task, request.selectedOptionIds());

    Set<TestAnswerOption> selectedOptions = findSelectedOptions(task, request.selectedOptionIds());

    TestTaskAnswer answer = answerRepository
        .findByTestTaskAssignmentId(assignment.getId())
        .orElseGet(() -> new TestTaskAnswer(assignment));

    answer.replaceSelectedOptions(selectedOptions);
    TestTaskAnswer savedAnswer = answerRepository.save(answer);

    log.atInfo()
        .addKeyValue("userId", userId)
        .addKeyValue("testTaskAssignmentId", assignment.getId())
        .addKeyValue("selectedOptionsCount", selectedOptions.size())
        .log("Test task answer saved");

    return answerMapper.toResponse(savedAnswer);
  }

  private void validateTestIsAvailable(TestAssignment assignment) {
    if (assignment.getStatus() != TestAssignmentStatus.IN_PROGRESS) {
      throw new BusinessRuleSubmissionViolationException("Answers can only be changed while the test is in progress");
    }

    if (assignment.getExpiresAt() == null || !assignment.getExpiresAt().isAfter(Instant.now())) {
      throw new BusinessRuleSubmissionViolationException("Test time has expired");
    }
  }

  private void validateSelectedOptionsCount(TestTask task, Set<Long> selectedOptionIds) {
    if (!task.isMultiple() && selectedOptionIds.size() != 1) {
      throw new BusinessRuleSubmissionViolationException("Exactly one answer option must be selected for a single-choice task");
    }

    if (task.isMultiple() && selectedOptionIds.isEmpty()) {
      throw new BusinessRuleSubmissionViolationException("At least one answer option must be selected for a multiple-choice task");
    }
  }

  private Set<TestAnswerOption> findSelectedOptions(TestTask task, Set<Long> selectedOptionIds) {
    List<TestAnswerOption> foundOptions =
        answerOptionRepository.findAllByTaskIdAndIdInAndDeletedAtIsNull(
            task.getId(),
            selectedOptionIds
        );

    if (foundOptions.size() != selectedOptionIds.size()) {
      throw new TestAnswerOptionNotFoundException("One or more selected answer options do not exist or do not belong to the test task");
    }

    return new HashSet<>(foundOptions);
  }
}
