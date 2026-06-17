package ru.hh.school.analyst.task.service;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;
import ru.hh.school.analyst.task.dto.CreateOpenTaskRequest;
import ru.hh.school.analyst.task.dto.TaskDetailsResponse;
import ru.hh.school.analyst.task.dto.TaskShortResponse;
import ru.hh.school.analyst.task.dto.UpdateOpenTaskRequest;
import ru.hh.school.analyst.task.entity.Task;
import ru.hh.school.analyst.task.entity.TaskStatus;
import ru.hh.school.analyst.task.repository.TaskRepository;
import ru.hh.school.analyst.task.exception.TaskNotFoundException;
import ru.hh.school.analyst.task.exception.TaskValidationException;
import java.util.List;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

@Service
public class TaskService {

  private final TaskRepository taskRepository;
  private static final Logger log = LoggerFactory.getLogger(TaskService.class);

  public TaskService(TaskRepository taskRepository) {
    this.taskRepository = taskRepository;
  }

  @Transactional
  public TaskDetailsResponse createOpenTask(CreateOpenTaskRequest request) {
    Task task = new Task(
        request.title(),
        request.shortDescription(),
        request.conditionText(),
        request.openTaskKind(),
        request.maxScore(),
        request.markingScheme()
    );

    Task savedTask = taskRepository.save(task);

    log.info("Open task created: taskId={}, title={}", savedTask.getId(), savedTask.getTitle());

    return TaskDetailsResponse.from(savedTask);
  }

  @Transactional(readOnly = true)
  public List<TaskShortResponse> getTasks(TaskStatus status) {
    List<Task> tasks;

    if (status == null) {
      tasks = taskRepository.findAllByOrderByCreatedAtDesc();
    } else {
      tasks = taskRepository.findAllByStatusOrderByCreatedAtDesc(status);
    }

    return tasks.stream()
        .map(TaskShortResponse::from)
        .toList();
  }

  @Transactional(readOnly = true)
  public TaskDetailsResponse getTaskById(Long taskId) {
    Task task = findTaskOrThrow(taskId);
    return TaskDetailsResponse.from(task);
  }

  @Transactional
  public TaskDetailsResponse updateTask(Long taskId, UpdateOpenTaskRequest request) {
    Task task = findTaskOrThrow(taskId);

    if (!task.isDraft()) {
      throw new TaskValidationException("Only tasks in DRAFT status can be edited");
    }

    task.updateDraft(
        request.title(),
        request.shortDescription(),
        request.conditionText(),
        request.openTaskKind(),
        request.maxScore(),
        request.markingScheme()
    );

    log.info("Task updated: taskId={}", task.getId());

    return TaskDetailsResponse.from(task);
  }

  @Transactional
  public TaskDetailsResponse publishTask(Long taskId) {
    Task task = findTaskOrThrow(taskId);

    if (!task.isDraft()) {
      throw new TaskValidationException("Only tasks in DRAFT status can be published");
    }

    validateTaskBeforePublish(task);
    task.publish();

    log.info("Task published: taskId={}", task.getId());

    return TaskDetailsResponse.from(task);
  }

  @Transactional
  public TaskDetailsResponse archiveTask(Long taskId) {
    Task task = findTaskOrThrow(taskId);

    if (!task.isPublished()) {
      throw new TaskValidationException("Only tasks in PUBLISHED status can be archived");
    }

    task.archive();

    log.info("Task archived: taskId={}", task.getId());

    return TaskDetailsResponse.from(task);
  }

  @Transactional(readOnly = true)
  public void ensureTaskIsDraft(Long taskId) {
    Task task = findTaskOrThrow(taskId);

    if (task.getStatus() != TaskStatus.DRAFT) {
      throw new TaskValidationException("Task files can only be modified while the task is in DRAFT status");
    }
  }

  private Task findTaskOrThrow(Long taskId) {
    return taskRepository.findById(taskId)
        .orElseThrow(() -> new TaskNotFoundException(taskId));
  }

  private void validateTaskBeforePublish(Task task) {
    if (!StringUtils.hasText(task.getTitle())) {
      throw new TaskValidationException("Task title is required before publishing");
    }

    if (!StringUtils.hasText(task.getShortDescription())) {
      throw new TaskValidationException("Task short description is required before publishing");
    }

    if (!StringUtils.hasText(task.getConditionText())) {
      throw new TaskValidationException("Task condition is required before publishing");
    }

    if (task.getOpenTaskKind() == null) {
      throw new TaskValidationException("Open task kind is required before publishing");
    }

    if (task.getMaxScore() == null) {
      throw new TaskValidationException("Maximum score is required before publishing");
    }

    if (task.getMaxScore() < 1) {
      throw new TaskValidationException("Maximum score must be at least 1");
    }

    if (task.getMaxScore() > 100) {
      throw new TaskValidationException("Maximum score must not exceed 100");
    }

    if (!StringUtils.hasText(task.getMarkingScheme())) {
      throw new TaskValidationException("Marking scheme is required before publishing");
    }
  }
}
