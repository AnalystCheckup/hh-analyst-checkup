package ru.hh.school.analyst.assignment.service;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import ru.hh.school.analyst.assignment.dto.AllAssignedTasks;
import ru.hh.school.analyst.assignment.dto.AssignmentOpenTaskResponse;
import ru.hh.school.analyst.assignment.dto.AssignmentTestResponse;
import ru.hh.school.analyst.assignment.dto.AssignmentTestShortResponse;
import ru.hh.school.analyst.assignment.dto.AssignmentOpenTaskShortResponse;
import ru.hh.school.analyst.assignment.entity.CandidateTaskAssignment;
import ru.hh.school.analyst.assignment.entity.TestAssignment;
import ru.hh.school.analyst.assignment.entity.TestAssignmentStatus;
import ru.hh.school.analyst.assignment.entity.TestTaskAssignment;
import ru.hh.school.analyst.assignment.exception.CandidateTaskAssignmentConflictException;
import ru.hh.school.analyst.assignment.exception.CandidateTaskAssignmentNotFoundException;
import ru.hh.school.analyst.assignment.mapper.TestAssignmentMapper;
import ru.hh.school.analyst.assignment.repository.CandidateTaskAssignmentRepository;
import ru.hh.school.analyst.assignment.repository.TestAssignmentRepository;
import ru.hh.school.analyst.assignment.repository.TestAssignmentTaskRepository;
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
import ru.hh.school.analyst.task.entity.TestTask;
import ru.hh.school.analyst.task.mapper.OpenTaskMapper;
import ru.hh.school.analyst.task.repository.OpenTaskRepository;
import ru.hh.school.analyst.task.repository.TestTaskRepository;
import ru.hh.school.analyst.task.service.OpenTaskService;

import java.util.ArrayList;
import java.util.Collections;
import java.util.List;

@Service
public class CandidateTaskAssignmentService {

  private static final Logger logger = LoggerFactory.getLogger(CandidateTaskAssignmentService.class);

  private static final List<TestAssignmentStatus> ACTIVE_STATUSES =
      List.of(TestAssignmentStatus.ASSIGNED, TestAssignmentStatus.IN_PROGRESS);

  private final CandidateTaskAssignmentRepository openTaskAssignmentRepository;
  private final TestAssignmentRepository testAssignmentRepository;
  private final TestAssignmentTaskRepository testAssignmentTaskRepository;
  private final OpenTaskRepository openTaskRepository;
  private final TestTaskRepository testTaskRepository;
  private final SettingService settingService;
  private final UserRepository userRepository;
  private final FileService fileService;
  private final OpenTaskService openTaskService;
  private final OpenTaskMapper openTaskMapper;

  private final TestAssignmentMapper testAssignmentMapper;

  public CandidateTaskAssignmentService(
      CandidateTaskAssignmentRepository openTaskAssignmentRepository,
      TestAssignmentRepository testAssignmentRepository,
      TestAssignmentTaskRepository testAssignmentTaskRepository,
      OpenTaskRepository openTaskRepository,
      TestTaskRepository testTaskRepository,
      SettingService settingService,
      UserRepository userRepository,
      FileService fileService,
      OpenTaskService openTaskService,
      OpenTaskMapper openTaskMapper,
      TestAssignmentMapper testAssignmentMapper
  ) {
    this.openTaskAssignmentRepository = openTaskAssignmentRepository;
    this.testAssignmentRepository = testAssignmentRepository;
    this.testAssignmentTaskRepository = testAssignmentTaskRepository;
    this.openTaskRepository = openTaskRepository;
    this.testTaskRepository = testTaskRepository;
    this.settingService = settingService;
    this.userRepository = userRepository;
    this.fileService = fileService;
    this.openTaskService = openTaskService;
    this.openTaskMapper = openTaskMapper;
    this.testAssignmentMapper = testAssignmentMapper;
  }


  @Transactional
  public void assignTasksIfNeeded(User candidate) {
    SettingsSnapshot settings = settingService.getSettings();

    userRepository.acquireLock(candidate.getId());
    List<CandidateTaskAssignment> openTasksAssignments = new ArrayList<>();
    List<TestTaskAssignment> testAssignmentTasks = new ArrayList<>();

    if (openTaskAssignmentRepository.existsByAccountUserId(candidate.getId())) {
      logger.atDebug().addKeyValue("userId", candidate.getId()).log("Open tasks already assigned, skipping");
    } else {
      openTasksAssignments = assignOpenTasks(candidate, settings);
    }

    if (testAssignmentRepository.existsByAccountUserIdAndStatusIn(candidate.getId(), ACTIVE_STATUSES)) {
      logger.atDebug().addKeyValue("userId", candidate.getId()).log("Test already assigned, skipping");
    }
    else {
      testAssignmentTasks = assignTestTasks(candidate, settings);
    }

    logger.atInfo()
        .addKeyValue("userId", candidate.getId())
        .addKeyValue("total", openTasksAssignments.size() + testAssignmentTasks.size())
        .log("Assigned tasks to candidate");
  }

  @Transactional(readOnly = true)
  public AllAssignedTasks getAssignedTasks(User candidate) {
    List<AssignmentOpenTaskShortResponse> openTasks = getAssignedOpenTasks(candidate.getId());
    List<AssignmentTestShortResponse> tests = getAssignedTests(candidate.getId());
    return new AllAssignedTasks(openTasks, tests);
  }

  @Transactional(readOnly = true)
  public List<AssignmentOpenTaskShortResponse> getAssignedOpenTasks(Long userId) {
    return openTaskAssignmentRepository.findAllByAccountUserId(userId).stream()
        .filter(assignment -> assignment.getOpenTask().isPublished())
        .map(assignment -> new AssignmentOpenTaskShortResponse(
            assignment.getId(),
            CandidateOpenTaskShortResponse.from(assignment.getOpenTask())
        ))
        .toList();
  }

  @Transactional(readOnly = true)
  public List<AssignmentTestShortResponse> getAssignedTests(Long userId) {
    return testAssignmentRepository.findAllByAccountUserId(userId).stream()
        .map(assignment -> testAssignmentMapper.toShortResponse(assignment))
        .toList();
  }

  @Transactional
  public AssignmentTestResponse getAssignedTestAndStart(Long userId, Long testId) {
    TestAssignment test = getTestByIdAndUserIdOrThrow(testId, userId);
    test.start();
    return testAssignmentMapper.toResponse(test);
  }

  @Transactional(readOnly = true)
  public CandidateTaskAssignment getOpenTaskByIdAndUserIdOrThrow(Long assignmentId, Long userId) {
    return openTaskAssignmentRepository.findByIdAndAccountUserId(assignmentId, userId)
        .orElseThrow(() -> new CandidateTaskAssignmentNotFoundException(assignmentId));
  }

  private TestAssignment getTestByIdAndUserIdOrThrow(Long assignmentId, Long userId) {
    return testAssignmentRepository.findByIdAndAccountUserId(assignmentId, userId)
        .orElseThrow(() -> new CandidateTaskAssignmentNotFoundException(assignmentId));
  }

  private List<CandidateTaskAssignment> assignOpenTasks(User candidate, SettingsSnapshot settings) {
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

    openTaskAssignmentRepository.saveAll(assignments);

    return assignments;
  }

  private List<TestTaskAssignment> assignTestTasks(User candidate, SettingsSnapshot settings) {
    List<TestTask> published = testTaskRepository.findAllByStatus(TaskStatus.PUBLISHED);

    if (published.size() < settings.countTasksForTest()) {
      throw new CandidateTaskAssignmentConflictException("Not enough published test tasks: required "
          + settings.countTasksForTest() + ", available " + published.size());
  }

    Collections.shuffle(published);

    List<TestTask> selected = new ArrayList<>();
    selected.addAll(published.subList(0, settings.countTasksForTest()));

    TestAssignment testAssignment = new TestAssignment(candidate, settings.durationMinutesOfTest());
    testAssignmentRepository.save(testAssignment);

    List<TestTaskAssignment> assignments = selected.stream()
        .map(task -> new TestTaskAssignment(testAssignment, task))
        .toList();
    testAssignmentTaskRepository.saveAll(assignments);

    return assignments;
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
    return openTaskAssignmentRepository.findByIdAndAccountUserId(assignmentId, userId)
        .orElseThrow(() -> new CandidateTaskAssignmentNotFoundException(assignmentId));
  }

  @Transactional(readOnly = true)
  public CandidateTaskAssignment getAssignmentByOpenTaskIdAndUserIdOrThrow(Long openTaskId, Long userId) {
    return openTaskAssignmentRepository.findByAccountUserIdAndOpenTaskId(userId, openTaskId)
        .orElseThrow(() -> new CandidateTaskAssignmentNotFoundException(openTaskId, userId));
  }
}
