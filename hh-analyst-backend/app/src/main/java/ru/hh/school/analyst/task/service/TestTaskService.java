package ru.hh.school.analyst.task.service;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import ru.hh.school.analyst.task.dto.testTask.TestTaskRequest;
import ru.hh.school.analyst.task.dto.testTask.TestTaskListResponse;
import ru.hh.school.analyst.task.dto.testTask.TestTaskResponse;
import ru.hh.school.analyst.task.entity.OpenTask;
import ru.hh.school.analyst.task.entity.TaskStatus;
import ru.hh.school.analyst.task.entity.TestTask;
import ru.hh.school.analyst.task.exception.TaskNotFoundException;
import ru.hh.school.analyst.task.exception.TaskValidationException;
import ru.hh.school.analyst.task.mapper.TestTaskMapper;
import ru.hh.school.analyst.task.repository.TestTaskRepository;
import ru.hh.school.analyst.task.util.TaskSpecifications;
import ru.hh.school.analyst.task.util.TestTaskSpecifications;

@Service
public class TestTaskService {

  private static final Logger logger = LoggerFactory.getLogger(TestTaskService.class);
  private final TestTaskRepository testTaskRepository;
  private final TestTaskMapper testTaskMapper;
  private final TestAnswerOptionService testAnswerOptionService;

  public TestTaskService(TestTaskRepository testTaskRepository, TestTaskMapper testTaskMapper, TestAnswerOptionService testAnswerOptionService) {
    this.testTaskRepository = testTaskRepository;
    this.testTaskMapper = testTaskMapper;
    this.testAnswerOptionService = testAnswerOptionService;
  }

  @Transactional(readOnly = true)
  public TestTaskListResponse getAllTestTasks(String title, TaskStatus status, Integer scoreFrom, Boolean isMultiple, Sort.Direction sortDirection) {
    logger.debug("Getting all test tasks");

    validateFilterParameters(scoreFrom);
    Sort.Direction effectiveDirection = sortDirection != null ? sortDirection : Sort.Direction.DESC;

    Specification<TestTask> specification =
        TaskSpecifications.<TestTask>titleContains(title)
            .and(TaskSpecifications.hasStatus(status))
            .and(TestTaskSpecifications.hasScoreFrom(scoreFrom))
            .and(TestTaskSpecifications.isMultiple(isMultiple));

    Sort sort = Sort.by(effectiveDirection, "createdAt");

    return testTaskMapper.toListResponse(testTaskRepository.findAll(specification, sort));
  }

  @Transactional(readOnly = true)
  public TestTaskResponse getTestTask(Long taskId) {
    logger.debug("Getting test task with id={}", taskId);

    TestTask testTask = getByIdOrThrow(taskId);
    return testTaskMapper.toResponse(testTask);
  }

  @Transactional
  public TestTaskResponse createTestTask(TestTaskRequest request) {
    logger.debug("Creating test task with title='{}'", request.title());

    TestTask testTask = new TestTask(
        request.title(),
        request.isMultiple(),
        request.score()
    );
    testTaskRepository.save(testTask);
    testAnswerOptionService.createAll(testTask, request.answerOptions());

    logger.info("Created test task with id={} and title='{}'",
        testTask.getId(),
        testTask.getTitle());

    return testTaskMapper.toResponse(testTask);
  }

  @Transactional
  public TestTaskResponse updateTestTask(Long taskId, TestTaskRequest request) {
    logger.debug("Updating test task with id={}", taskId);

    TestTask task = getByIdOrThrow(taskId);
    if (!task.isDraft()) {
      throw new TaskValidationException("Only test tasks in DRAFT status can be edited");
    }
    task.updateDraft(request.title(), request.isMultiple(), request.score());
    testAnswerOptionService.updateAll(task, request.answerOptions());

    logger.info("Updated test task with id={} ", taskId);

    return testTaskMapper.toResponse(task);
  }

  @Transactional
  public TestTaskResponse publishTestTask(Long taskId) {
    logger.debug("Publishing test task with id={}", taskId);

    TestTask task = getByIdOrThrow(taskId);
    validateBeforePublish(task);
    task.publish();

    logger.info("Published test task with id={}", taskId);

    return testTaskMapper.toResponse(task);
  }

  @Transactional
  public TestTaskResponse archiveTestTask(Long taskId) {
    logger.debug("Archiving test task with id={}", taskId);

    TestTask task = getByIdOrThrow(taskId);
    if (!task.isPublished()) {
      throw new TaskValidationException("Only test tasks in PUBLISHED status can be archived");
    }
    task.archive();

    logger.info("Archived test task with id={}", taskId);

    return testTaskMapper.toResponse(task);
  }

  private void validateBeforePublish(TestTask task) {
    if (!task.isDraft()) {
      throw new TaskValidationException("Only test tasks in DRAFT status can be published");
    }
    if (testTaskRepository.existsByTitleAndStatus(task.getTitle(), TaskStatus.PUBLISHED)) {
      throw new TaskValidationException("There is already a test task with that title");
    }
    testAnswerOptionService.validateBeforePublish(task);
  }

  private void validateFilterParameters(Integer scoreFrom) {
    if (scoreFrom == null) {
      return;
    }

    if (scoreFrom < 1) {
      throw new TaskValidationException("Parameter 'scoreFrom' must be at least 1");
    }
  }

  private TestTask getByIdOrThrow(Long taskId) {
    return testTaskRepository.findById(taskId)
        .orElseThrow(() -> new TaskNotFoundException(taskId));
  }
}
