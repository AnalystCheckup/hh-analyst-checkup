package ru.hh.school.analyst.task.service;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;
import ru.hh.school.analyst.assignment.repository.CandidateTaskAssignmentRepository;
import ru.hh.school.analyst.task.dto.openTask.CreateOpenTaskRequest;
import ru.hh.school.analyst.task.dto.openTask.OpenTaskDetailsResponse;
import ru.hh.school.analyst.task.dto.openTask.OpenTaskShortResponse;
import ru.hh.school.analyst.task.dto.openTask.UpdateOpenTaskRequest;
import ru.hh.school.analyst.task.entity.OpenTask;
import ru.hh.school.analyst.task.entity.TaskStatus;
import ru.hh.school.analyst.task.exception.TaskNotFoundException;
import ru.hh.school.analyst.task.exception.TaskValidationException;
import ru.hh.school.analyst.task.repository.OpenTaskRepository;
import ru.hh.school.analyst.task.util.TaskSpecifications;
import ru.hh.school.analyst.task.util.OpenTaskSpecifications;

import java.util.List;

@Service
public class OpenTaskService {

  private static final Logger log = LoggerFactory.getLogger(OpenTaskService.class);

  private final OpenTaskRepository openTaskRepository;
  private final CandidateTaskAssignmentRepository candidateTaskAssignmentRepository;

  public OpenTaskService(OpenTaskRepository openTaskRepository, CandidateTaskAssignmentRepository candidateTaskAssignmentRepository) {
    this.openTaskRepository = openTaskRepository;
    this.candidateTaskAssignmentRepository = candidateTaskAssignmentRepository;
  }

  @Transactional
  public OpenTaskDetailsResponse createOpenTask(CreateOpenTaskRequest request) {
    OpenTask openTask = new OpenTask(
        request.title(),
        request.conditionText(),
        request.withCoding(),
        request.maxScore(),
        request.markingScheme()
    );

    OpenTask savedOpenTask = openTaskRepository.save(openTask);

    log.info("Open task created: openTaskId={}, title={}", savedOpenTask.getId(), savedOpenTask.getTitle());

    return OpenTaskDetailsResponse.from(savedOpenTask, false);
  }

  @Transactional(readOnly = true)
  public List<OpenTaskShortResponse> getOpenTasks(String title, TaskStatus status, Integer maxScoreFrom, Boolean withCoding, Sort.Direction sortDirection) {
    validateFilterParameters(maxScoreFrom);

    Sort.Direction effectiveDirection = sortDirection != null ? sortDirection : Sort.Direction.DESC;

    log.debug("Searching open tasks: title='{}', status={}, maxScoreFrom={}, withCoding={}, sortDirection={}", title, status, maxScoreFrom, withCoding, effectiveDirection);

    Specification<OpenTask> specification =
        TaskSpecifications.<OpenTask>titleContains(title)
            .and(TaskSpecifications.hasStatus(status))
            .and(OpenTaskSpecifications.hasMaxScoreFrom(maxScoreFrom))
            .and(OpenTaskSpecifications.hasCoding(withCoding));

    Sort sort = Sort.by(effectiveDirection, "createdAt");

    return openTaskRepository.findAll(specification, sort).stream()
        .map(OpenTaskShortResponse::from)
        .toList();
  }

  private void validateFilterParameters(Integer maxScoreFrom) {
    if (maxScoreFrom == null) {
      return;
    }

    if (maxScoreFrom < 1) {
      throw new TaskValidationException("Parameter 'maxScoreFrom' must be at least 1");
    }

    if (maxScoreFrom > 100) {
      throw new TaskValidationException("Parameter 'maxScoreFrom' must not exceed 100");
    }
  }

  @Transactional(readOnly = true)
  public OpenTaskDetailsResponse getOpenTaskById(Long openTaskId) {
    OpenTask openTask = findOpenTaskOrThrow(openTaskId);
    boolean hasAssignments = candidateTaskAssignmentRepository.existsByOpenTaskId(openTaskId);
    return OpenTaskDetailsResponse.from(openTask, hasAssignments);
  }

  public OpenTask getByIdOrThrow(Long openTaskId) {
    return openTaskRepository.findById(openTaskId)
        .orElseThrow(() -> new TaskNotFoundException(openTaskId));
  }

  @Transactional
  public OpenTaskDetailsResponse updateOpenTask(Long openTaskId, UpdateOpenTaskRequest request) {
    OpenTask openTask = findOpenTaskOrThrow(openTaskId);

    if (!openTask.isDraft()) {
      throw new TaskValidationException("Only open tasks in DRAFT status can be edited");
    }

    openTask.updateDraft(
        request.title(),
        request.conditionText(),
        request.withCoding(),
        request.maxScore(),
        request.markingScheme()
    );

    log.info("Open task updated: openTaskId={}", openTask.getId());

    return OpenTaskDetailsResponse.from(openTask, false);
  }

  @Transactional
  public OpenTaskDetailsResponse publishOpenTask(Long openTaskId) {
    OpenTask openTask = findOpenTaskOrThrow(openTaskId);

    if (!openTask.isDraft()) {
      throw new TaskValidationException("Only open tasks in DRAFT status can be published");
    }

    validateOpenTaskBeforePublish(openTask);
    openTask.publish();

    log.info("Open task published: openTaskId={}", openTask.getId());

    return OpenTaskDetailsResponse.from(openTask, false);
  }

  @Transactional
  public OpenTaskDetailsResponse archiveOpenTask(Long openTaskId) {
    OpenTask openTask = findOpenTaskOrThrow(openTaskId);

    if (!openTask.isPublished()) {
      throw new TaskValidationException("Only open tasks in PUBLISHED status can be archived");
    }

    if (candidateTaskAssignmentRepository.existsByOpenTaskId(openTaskId)) {
      throw new TaskValidationException("Open task cannot be archived after it has been assigned to candidates");
    }

    openTask.archive();

    log.info("Open task archived: openTaskId={}", openTask.getId());

    return OpenTaskDetailsResponse.from(openTask, false);
  }

  @Transactional(readOnly = true)
  public void ensureOpenTaskIsDraft(Long openTaskId) {
    OpenTask openTask = findOpenTaskOrThrow(openTaskId);

    if (openTask.getStatus() != TaskStatus.DRAFT) {
      throw new TaskValidationException("Open task files can only be modified while the open task is in DRAFT status");
    }
  }

  @Transactional(readOnly = true)
  public OpenTask getPublishedOpenTaskByIdOrThrow(Long openTaskId) {
    OpenTask openTask = findOpenTaskOrThrow(openTaskId);

    if (!openTask.isPublished()) {
      throw new TaskValidationException("Open task is not published");
    }

    return openTask;
  }

  private OpenTask findOpenTaskOrThrow(Long openTaskId) {
    return openTaskRepository.findById(openTaskId)
        .orElseThrow(() -> new TaskNotFoundException(openTaskId));
  }

  private void validateOpenTaskBeforePublish(OpenTask openTask) {
    if (!StringUtils.hasText(openTask.getTitle())) {
      throw new TaskValidationException("Open task title is required before publishing");
    }

    if (!StringUtils.hasText(openTask.getConditionText())) {
      throw new TaskValidationException("Open task condition is required before publishing");
    }

    if (openTask.getWithCoding() == null) {
      throw new TaskValidationException("Coding flag is required before publishing");
    }

    if (openTask.getMaxScore() == null) {
      throw new TaskValidationException("Maximum score is required before publishing");
    }

    if (openTask.getMaxScore() < 1) {
      throw new TaskValidationException("Maximum score must be at least 1");
    }

    if (openTask.getMaxScore() > 100) {
      throw new TaskValidationException("Maximum score must not exceed 100");
    }

    if (!StringUtils.hasText(openTask.getMarkingScheme())) {
      throw new TaskValidationException("Marking scheme is required before publishing");
    }
  }
}
