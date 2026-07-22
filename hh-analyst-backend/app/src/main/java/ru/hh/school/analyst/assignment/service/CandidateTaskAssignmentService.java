package ru.hh.school.analyst.assignment.service;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import ru.hh.school.analyst.assignment.dto.AssignmentOpenTaskResponse;
import ru.hh.school.analyst.assignment.dto.AssignmentOpenTaskShortResponse;
import ru.hh.school.analyst.assignment.entity.CandidateTaskAssignment;
import ru.hh.school.analyst.assignment.exception.CandidateTaskAssignmentConflictException;
import ru.hh.school.analyst.assignment.exception.CandidateTaskAssignmentNotFoundException;
import ru.hh.school.analyst.assignment.repository.CandidateTaskAssignmentRepository;
import ru.hh.school.analyst.candidate.entity.User;
import ru.hh.school.analyst.candidate.repository.UserRepository;
import ru.hh.school.analyst.setting.dto.SettingsSnapshot;
import ru.hh.school.analyst.setting.service.SettingService;
import ru.hh.school.analyst.storage.entity.File;
import ru.hh.school.analyst.storage.entity.FileEntityType;
import ru.hh.school.analyst.storage.service.FileService;
import ru.hh.school.analyst.task.dto.openTask.CandidateOpenTaskShortResponse;
import ru.hh.school.analyst.task.entity.OpenTask;
import ru.hh.school.analyst.task.entity.TaskStatus;
import ru.hh.school.analyst.task.mapper.OpenTaskMapper;
import ru.hh.school.analyst.task.repository.OpenTaskRepository;
import ru.hh.school.analyst.task.service.OpenTaskService;

import java.util.ArrayList;
import java.util.Collections;
import java.util.List;

@Service
public class CandidateTaskAssignmentService {

    private static final Logger logger = LoggerFactory.getLogger(CandidateTaskAssignmentService.class);

    private final FileService fileService;
    private final OpenTaskService openTaskService;
    private final CandidateTaskAssignmentRepository assignmentRepository;
    private final OpenTaskRepository openTaskRepository;
    private final SettingService settingService;
    private final UserRepository userRepository;
    private final OpenTaskMapper openTaskMapper;

    public CandidateTaskAssignmentService(
        FileService fileService, OpenTaskService openTaskService, CandidateTaskAssignmentRepository assignmentRepository,
        OpenTaskRepository openTaskRepository,
        SettingService settingService,
        UserRepository userRepository, OpenTaskMapper openTaskMapper
    ) {
      this.fileService = fileService;
      this.openTaskService = openTaskService;
      this.assignmentRepository = assignmentRepository;
        this.openTaskRepository = openTaskRepository;
        this.settingService = settingService;
        this.userRepository = userRepository;
      this.openTaskMapper = openTaskMapper;
    }

    @Transactional
    public void assignTasksIfNeeded(User candidate) {
        SettingsSnapshot settings = settingService.getSettings();

        userRepository.acquireLock(candidate.getId());
        if (assignmentRepository.existsByAccountUserId(candidate.getId())) {
            logger.atDebug().addKeyValue("userId", candidate.getId()).log("Tasks already assigned, skipping");
            return;
        }

        List<OpenTask> published = openTaskRepository.findAllByStatus(TaskStatus.PUBLISHED);

        List<OpenTask> codingPool = new ArrayList<>();
        List<OpenTask> nonCodingPool = new ArrayList<>();
        for (OpenTask task : published) {
            if (task.getWithCoding()) {
                codingPool.add(task);
            } else {
                nonCodingPool.add(task);
            }
        }

        if (codingPool.size() < settings.countTasksWithCoding()) {
            throw new CandidateTaskAssignmentConflictException("Not enough published coding tasks: required "
                    + settings.countTasksWithCoding() + ", available " + codingPool.size());
        }
        if (nonCodingPool.size() < settings.countTasksWithoutCoding()) {
            throw new CandidateTaskAssignmentConflictException("Not enough published non-coding tasks: required "
                    + settings.countTasksWithoutCoding() + ", available " + nonCodingPool.size());
        }

        Collections.shuffle(codingPool);
        Collections.shuffle(nonCodingPool);

        List<OpenTask> selected = new ArrayList<>();
        selected.addAll(codingPool.subList(0, settings.countTasksWithCoding()));
        selected.addAll(nonCodingPool.subList(0, settings.countTasksWithoutCoding()));

        List<CandidateTaskAssignment> assignments = selected.stream()
                .map(task -> new CandidateTaskAssignment(candidate, task))
                .toList();

        assignmentRepository.saveAll(assignments);

        logger.atInfo()
                .addKeyValue("userId", candidate.getId())
                .addKeyValue("total", assignments.size())
                .log("Assigned tasks to candidate");
    }

  // TODO: добавить аналогичный метод для MCQ заданий
  @Transactional(readOnly = true)
  public List<AssignmentOpenTaskShortResponse> getAssignedOpenTasks(Long userId) {
    return assignmentRepository.findAllByAccountUserId(userId).stream()
        .filter(assignment -> assignment.getOpenTask().isPublished())
        .map(assignment -> new AssignmentOpenTaskShortResponse(
            assignment.getId(),
            CandidateOpenTaskShortResponse.from(assignment.getOpenTask())
        ))
        .toList();
  }

  @Transactional(readOnly = true)
  public AssignmentOpenTaskResponse getAssignedOpenTask(Long userId, Long openTaskId) {
    CandidateTaskAssignment assignment = getAssignmentByOpenTaskIdAndUserIdOrThrow(openTaskId, userId);
    OpenTask openTask = openTaskService.getPublishedOpenTaskByIdOrThrow(openTaskId);
    List<File> files = fileService.getFiles(FileEntityType.TASK, openTaskId);

    return new AssignmentOpenTaskResponse(
        assignment.getId(),
        openTaskMapper.toResponseForCandidate(openTask, files)
    );
  }

  @Transactional(readOnly = true)
  public CandidateTaskAssignment getByIdAndUserIdOrThrow(Long assignmentId, Long userId) {
    return assignmentRepository.findByIdAndAccountUserId(assignmentId, userId)
        .orElseThrow(() -> new CandidateTaskAssignmentNotFoundException(assignmentId));
  }

  @Transactional(readOnly = true)
  public CandidateTaskAssignment getAssignmentByOpenTaskIdAndUserIdOrThrow(Long openTaskId, Long userId) {
    return assignmentRepository.findByAccountUserIdAndOpenTaskId(userId, openTaskId)
        .orElseThrow(() -> new CandidateTaskAssignmentNotFoundException(openTaskId, userId));
  }
}
