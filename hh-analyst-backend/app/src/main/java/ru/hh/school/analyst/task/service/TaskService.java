package ru.hh.school.analyst.task.service;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import ru.hh.school.analyst.task.dto.CreateOpenTaskRequest;
import ru.hh.school.analyst.task.dto.TaskDetailsResponse;
import ru.hh.school.analyst.task.dto.TaskShortResponse;
import ru.hh.school.analyst.task.dto.UpdateOpenTaskRequest;
import ru.hh.school.analyst.task.entity.Task;
import ru.hh.school.analyst.task.entity.TaskStatus;
import ru.hh.school.analyst.task.repository.TaskRepository;
import ru.hh.school.analyst.task.exception.TaskNotFoundException;
import ru.hh.school.analyst.task.exception.TaskStatusConflictException;
import java.math.BigDecimal;
import java.util.List;

@Service
public class TaskService {

  private final TaskRepository taskRepository;

  public TaskService(TaskRepository taskRepository) {
    this.taskRepository = taskRepository;
  }

  @Transactional
  public TaskDetailsResponse createOpenTask(CreateOpenTaskRequest request) {
    Task task = new Task(
        request.title(),
        request.shortDescription(),
        request.conditionText(),
        request.maxScore(),
        request.markingScheme()
    );

    Task savedTask = taskRepository.save(task);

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
      throw new TaskStatusConflictException("Only tasks in DRAFT status can be edited");
    }

    task.updateDraft(
        request.title(),
        request.shortDescription(),
        request.conditionText(),
        request.maxScore(),
        request.markingScheme()
    );

    return TaskDetailsResponse.from(task);
  }

  @Transactional
  public TaskDetailsResponse publishTask(Long taskId) {
    Task task = findTaskOrThrow(taskId);

    if (!task.isDraft()) {
      throw new TaskStatusConflictException("Only tasks in DRAFT status can be published");
    }

    validateTaskBeforePublish(task);
    task.publish();

    return TaskDetailsResponse.from(task);
  }

  @Transactional
  public TaskDetailsResponse archiveTask(Long taskId) {
    Task task = findTaskOrThrow(taskId);

    if (!task.isPublished()) {
      throw new TaskStatusConflictException("Only tasks in PUBLISHED status can be archived");
    }

    task.archive();

    return TaskDetailsResponse.from(task);
  }

  private Task findTaskOrThrow(Long taskId) {
    return taskRepository.findById(taskId)
        .orElseThrow(() -> new TaskNotFoundException(taskId));
  }

  private void validateTaskBeforePublish(Task task) {
    if (isBlank(task.getTitle())) {
      throw new IllegalStateException("Task title is required before publishing");
    }

    if (isBlank(task.getShortDescription())) {
      throw new IllegalStateException("Task short description is required before publishing");
    }

    if (isBlank(task.getConditionText())) {
      throw new IllegalStateException("Task condition is required before publishing");
    }

    if (task.getMaxScore() == null) {
      throw new IllegalStateException("Maximum score is required before publishing");
    }

    if (task.getMaxScore().signum() < 0) {
      throw new IllegalStateException("Maximum score must be at least 0");
    }

    if (task.getMaxScore().compareTo(BigDecimal.valueOf(100)) > 0) {
      throw new IllegalStateException("Maximum score must not exceed 100");
    }

    if (isBlank(task.getMarkingScheme())) {
      throw new IllegalStateException("Marking scheme is required before publishing");
    }
  }

  private boolean isBlank(String value) {
    return value == null || value.trim().isEmpty();
  }
}