package ru.hh.school.analyst.task.service;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import ru.hh.school.analyst.task.dto.testAnswerOption.TestAnswerOptionRequest;
import ru.hh.school.analyst.task.entity.TestAnswerOption;
import ru.hh.school.analyst.task.entity.TestTask;
import ru.hh.school.analyst.task.exception.TaskValidationException;
import ru.hh.school.analyst.task.exception.TestAnswerOptionNotFoundException;
import ru.hh.school.analyst.task.mapper.TestAnswerOptionMapper;
import ru.hh.school.analyst.task.repository.TestAnswerOptionRepository;

import java.util.HashSet;
import java.util.List;
import java.util.Locale;
import java.util.Set;
import java.util.stream.Collectors;

@Service
public class TestAnswerOptionService {
  private static final Logger logger = LoggerFactory.getLogger(TestAnswerOptionService.class);
  private final TestAnswerOptionRepository testAnswerOptionRepository;
  private final TestAnswerOptionMapper testAnswerOptionMapper;

  private final int answerOptionsMinCount;
  private final int answerOptionsMaxCount;

  protected TestAnswerOptionService(TestAnswerOptionRepository testAnswerOptionRepository,
                                    TestAnswerOptionMapper testAnswerOptionMapper,
                                    @Value("${app.tasks.answer-options-min-count}") int answerOptionsMinCount,
                                    @Value("${app.tasks.answer-options-max-count}") int answerOptionsMaxCount) {
    this.testAnswerOptionRepository = testAnswerOptionRepository;
    this.testAnswerOptionMapper = testAnswerOptionMapper;
    this.answerOptionsMinCount = answerOptionsMinCount;
    this.answerOptionsMaxCount = answerOptionsMaxCount;
  }

  @Transactional
  protected void createAll(TestTask testTask, List<TestAnswerOptionRequest> requests) {
    logger.debug("Creating all test answer options");
    validateUniqueTexts(requests);
    requests.forEach(answerOption -> create(testTask, answerOption));
  }

  private TestAnswerOption create(TestTask testTask, TestAnswerOptionRequest request) {
    TestAnswerOption answerOption = new TestAnswerOption(
        testTask,
        request.text().trim(),
        request.isCorrect()
    );
    testAnswerOptionRepository.save(answerOption);
    testTask.addAnswerOption(answerOption);
    logger.info("Created test answer option with id={} ", answerOption.getId());
    return answerOption;
  }

  @Transactional
  protected void updateAll(TestTask testTask, List<TestAnswerOptionRequest> requests) {
    logger.debug("Updating all test answer options");
    validateUniqueTexts(requests);
    validateUniqueIds(requests);
    List<TestAnswerOptionRequest> existingRequests = requests.stream()
        .filter(request -> request.id() != null)
        .toList();

    Set<Long> existingIds = existingRequests.stream()
        .map(TestAnswerOptionRequest::id)
        .collect(Collectors.toSet());

    List<TestAnswerOptionRequest> newRequests = requests.stream()
        .filter(request -> request.id() == null)
        .toList();

    deleteRemoved(testTask, existingIds);

    updateExisting(testTask, existingRequests);

    testAnswerOptionRepository.flush();

    createNew(testTask, newRequests);
  }

  private void updateExisting(
      TestTask task,
      List<TestAnswerOptionRequest> existingRequests
  ) {

    for (TestAnswerOptionRequest request : existingRequests) {
      TestAnswerOption option =
          getByTaskIdAndAnswerOptionIdOrThrow(task.getId(), request.id());

      option.update(request.text().trim(), request.isCorrect());
      logger.info("Updated test answer option with id={} ", option.getId());
    }
  }

  private void deleteRemoved(
      TestTask task,
      Set<Long> existingIds
  ) {
    List<TestAnswerOption> toDelete = task.getAnswerOptions().stream()
        .filter(option -> !existingIds.contains(option.getId()))
        .toList();

    for (TestAnswerOption option : toDelete) {
      option.delete();
      task.removeAnswerOption(option);
      logger.info("Deleted test answer option with id={} ", option.getId());
    }
  }

  private void createNew(
      TestTask task,
      List<TestAnswerOptionRequest> newRequests
  ) {
    for (TestAnswerOptionRequest request : newRequests) {
      create(task, request);
    }
  }

  private TestAnswerOption getByTaskIdAndAnswerOptionIdOrThrow(Long taskId, Long answerOptionId) {
    return testAnswerOptionRepository.findByTaskIdAndIdAndDeletedAtIsNull(taskId, answerOptionId)
        .orElseThrow(() -> new TestAnswerOptionNotFoundException("Answer option with id = " + answerOptionId + " not found"));
  }

  public void validateBeforePublish(TestTask testTask) {
    List<TestAnswerOption> answerOptions = testTask.getAnswerOptions();
    validateCountAnswers(answerOptions);
    validateCorrectAnswers(testTask, answerOptions);
  }

  private void validateUniqueIds(List<TestAnswerOptionRequest> requests) {
    Set<Long> ids = new HashSet<>();

    for (TestAnswerOptionRequest request : requests) {
      if (request.id() == null) {
        continue;
      }

      if (!ids.add(request.id())) {
        throw new TaskValidationException("Answer option ids must be unique");
      }
    }
  }

  private void validateCorrectAnswers(TestTask testTask, List<TestAnswerOption> answerOptions) {
    long countCorrectAnswers = answerOptions.stream().filter(answerOption -> answerOption.isCorrect() == true).count();
    if (countCorrectAnswers == 0) {
      throw new TaskValidationException("Correct answers is not found");
    }
    if (countCorrectAnswers > 1 && !testTask.isMultiple()) {
      throw new TaskValidationException("Must be one correct answer");
    }
  }

  private void validateCountAnswers(List<TestAnswerOption> answerOptions) {
    if (answerOptions.size() > answerOptionsMaxCount || answerOptions.size() < answerOptionsMinCount) {
      throw new TaskValidationException("Incorrect number of answers");
    }
  }

  private void validateUniqueTexts(List<TestAnswerOptionRequest> requests) {
    Set<String> texts = new HashSet<>();

    for (TestAnswerOptionRequest request : requests) {
      String text = request.text().trim().toLowerCase(Locale.ROOT);

      if (!texts.add(text)) {
        throw new TaskValidationException("Answer options must have unique text");
      }
    }
  }
}
