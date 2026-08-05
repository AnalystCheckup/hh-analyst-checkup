package ru.hh.school.analyst.review.service;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import ru.hh.school.analyst.assignment.entity.TestAssignment;
import ru.hh.school.analyst.assignment.entity.TestAssignmentStatus;
import ru.hh.school.analyst.assignment.repository.TestAssignmentRepository;
import ru.hh.school.analyst.candidate.repository.UserRepository;
import ru.hh.school.analyst.review.entity.TestReview;
import ru.hh.school.analyst.review.repository.TestReviewRepository;
import ru.hh.school.analyst.submission.entity.TestTaskAnswer;
import ru.hh.school.analyst.task.entity.TestAnswerOption;

import java.util.List;
import java.util.Set;
import java.util.stream.Collectors;

@Service
public class TestReviewService {
  private static final Logger log = LoggerFactory.getLogger(TestReviewService.class);
  private final TestAssignmentRepository testAssignmentRepository;
  private final TestReviewRepository testReviewRepository;
  private final UserRepository userRepository;

  public TestReviewService(TestAssignmentRepository testAssignmentRepository, TestReviewRepository testReviewRepository, UserRepository userRepository) {
    this.testAssignmentRepository = testAssignmentRepository;
    this.testReviewRepository = testReviewRepository;
    this.userRepository = userRepository;
  }

  @Transactional
  public void reviewTestsByCandidate(Long candidateId) {
    userRepository.acquireLock(candidateId);
    List<TestAssignment> tests = testAssignmentRepository.findAllWithoutReviewByStatusAndUserId(TestAssignmentStatus.FINISHED, candidateId);

    tests.forEach(this::reviewTest);
  }

  private void reviewTest(TestAssignment test) {
    Long userId = test.getAccountUser().getId();

    userRepository.acquireLock(userId);

    Integer score = test.getTasks().stream().map(taskAssignment ->
        reviewTestTask(
            taskAssignment.getAnswer(),
            taskAssignment.getTestTask().getScore(),
            taskAssignment.getTestTask().getAnswerOptions()
        )
    ).mapToInt(Integer::intValue).sum();

    TestReview testReview = new TestReview(score);
    testReview.setTestAssignment(test);
    testReviewRepository.save(testReview);

    log.atInfo()
        .addKeyValue("userId", userId)
        .addKeyValue("testAssignmentId", test.getId())
        .log("Test assignment reviewed");
  }

  private Integer reviewTestTask(
      TestTaskAnswer testTaskAnswer, Integer maxScore, List<TestAnswerOption> answerOptions
  ) {
    if (testTaskAnswer == null) {
      return 0;
    }
    if (testTaskAnswer.getScore() != null) {
      return testTaskAnswer.getScore();
    }

    Set<TestAnswerOption> selectedOptions = testTaskAnswer.getSelectedOptions();
    if (selectedOptions.isEmpty()) {
      testTaskAnswer.assignScore(0);
      return 0;
    }

    boolean allCorrect = isCorrectAnswer(answerOptions, selectedOptions);

    if (allCorrect) {
      testTaskAnswer.assignScore(maxScore);
      return maxScore;
    } else {
      testTaskAnswer.assignScore(0);
      return 0;
    }
  }

  private boolean isCorrectAnswer(
      List<TestAnswerOption> answerOptions,
      Set<TestAnswerOption> selectedOptions
  ) {
    Set<Long> selectedOptionIds = selectedOptions.stream()
        .map(TestAnswerOption::getId)
        .collect(Collectors.toSet());

    int correctCount = 0;

    for (TestAnswerOption option : answerOptions) {
      boolean selected = selectedOptionIds.contains(option.getId());

      if (option.isCorrect()) {
        if (!selected) {
          return false;
        }
        correctCount++;
      } else if (selected) {
        return false;
      }
    }

    return selectedOptionIds.size() == correctCount;
  }
}
