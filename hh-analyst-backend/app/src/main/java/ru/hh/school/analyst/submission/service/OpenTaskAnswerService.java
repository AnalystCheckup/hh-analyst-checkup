package ru.hh.school.analyst.submission.service;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;
import ru.hh.school.analyst.assignment.entity.CandidateTaskAssignment;
import ru.hh.school.analyst.assignment.exception.CandidateTaskAssignmentNotFoundException;
import ru.hh.school.analyst.assignment.repository.CandidateTaskAssignmentRepository;
import ru.hh.school.analyst.candidate.entity.User;
import ru.hh.school.analyst.candidate.repository.UserRepository;
import ru.hh.school.analyst.candidate.service.UserService;
import ru.hh.school.analyst.setting.dto.SettingsSnapshot;
import ru.hh.school.analyst.setting.service.SettingService;
import ru.hh.school.analyst.storage.entity.File;
import ru.hh.school.analyst.storage.entity.FileEntityType;
import ru.hh.school.analyst.storage.service.FileService;
import ru.hh.school.analyst.submission.exception.AnswersAlreadySubmittedException;
import ru.hh.school.analyst.submission.exception.BusinessRuleSubmissionViolationException;
import ru.hh.school.analyst.submission.exception.DraftAnswerNotFoundException;
import ru.hh.school.analyst.submission.exception.SubmissionNotFoundException;
import ru.hh.school.analyst.submission.dto.OpenTaskAnswerRequest;
import ru.hh.school.analyst.submission.dto.OpenTaskAnswerShortResponse;
import ru.hh.school.analyst.submission.entity.AnswerStatus;
import ru.hh.school.analyst.submission.entity.OpenTaskAnswer;
import ru.hh.school.analyst.submission.dto.OpenTaskAnswersSubmittedEvent;
import ru.hh.school.analyst.submission.mapper.AnswerMapper;
import ru.hh.school.analyst.submission.repository.OpenTaskAnswerRepository;
import ru.hh.school.analyst.task.entity.OpenTask;

import java.util.List;

@Service
public class OpenTaskAnswerService {
  private static final Logger log = LoggerFactory.getLogger(OpenTaskAnswerService.class);
  private final OpenTaskAnswerRepository answerRepository;
  private final ApplicationEventPublisher events;
  private final CandidateTaskAssignmentRepository assignmentRepository;
  private final UserRepository userRepository;
  private final FileService fileService;
  private final SubmissionFilesValidator submissionFilesValidator;
  private final UserService userService;
  private final SettingService settingService;
  private final AnswerMapper answerMapper;

  public OpenTaskAnswerService(
      OpenTaskAnswerRepository answerRepository, CandidateTaskAssignmentRepository assignmentRepository,
      UserRepository userRepository, FileService fileService,
      SubmissionFilesValidator submissionFilesValidator, UserService userService,
      SettingService settingService, AnswerMapper answerMapper,
      ApplicationEventPublisher events
  ) {
    this.answerRepository = answerRepository;
    this.assignmentRepository = assignmentRepository;
    this.userRepository = userRepository;
    this.fileService = fileService;
    this.submissionFilesValidator = submissionFilesValidator;
    this.userService = userService;
    this.settingService = settingService;
    this.answerMapper = answerMapper;
    this.events = events;
  }

  @Transactional
  public OpenTaskAnswerShortResponse createOrRestore(OpenTaskAnswerRequest request, Long userId) {
    CandidateTaskAssignment assignment =
        getOpenTaskAssignmentByIdAndUserIdOrThrow(request.assignmentId(), userId);
    User user = userService.getByIdOrThrow(userId);

    return answerRepository.findByCandidateTaskAssignmentId(assignment.getId())
        .map(answer -> restore(request, user, answer, assignment))
        .orElseGet(() -> create(request, user, assignment));
  }

  @Transactional
  public OpenTaskAnswerShortResponse update(OpenTaskAnswerRequest request, Long userId) {
    CandidateTaskAssignment assignment = getOpenTaskAssignmentByIdAndUserIdOrThrow(request.assignmentId(), userId);
    User user = userService.getByIdOrThrow(userId);

    OpenTaskAnswer answer = answerRepository.findByCandidateTaskAssignmentId(assignment.getId())
        .orElseThrow(() -> new SubmissionNotFoundException("Open task answer not found"));

    if (answer.getStatus() != AnswerStatus.DRAFT) {
      throw new BusinessRuleSubmissionViolationException("Only answers with DRAFT status can be updated");
    }

    return update(request, user, answer, assignment);
  }

  @Transactional
  public void delete(Long answerId, Long userId) {
    OpenTaskAnswer answer = getByIdOrThrow(answerId);
    getOpenTaskAssignmentByIdAndUserIdOrThrow(answer.getCandidateTaskAssignment().getId(), userId);

    if (answer.getStatus() != AnswerStatus.DRAFT) {
      throw new BusinessRuleSubmissionViolationException("Only answers with DRAFT status can be deleted");
    }

    List<File> oldFiles = fileService.deleteFileRecords(FileEntityType.SUBMISSION, answer.getId());
    fileService.deleteObjectsAfterCommit(oldFiles);
    answer.delete();
    log.info("Open task answer deleted: answerId={}", answerId);
  }

  @Transactional
  public void submitAllAnswers(Long userId) {
    User candidate = userService.getByIdOrThrow(userId);
    userRepository.acquireLock(userId);

    List<OpenTaskAnswer> submittedAnswers = answerRepository.findAllByUserIdAndStatus(candidate.getId(), AnswerStatus.SUBMITTED);

    if (!submittedAnswers.isEmpty()) {
      throw new AnswersAlreadySubmittedException("Answers already submitted");
    }

    List<OpenTaskAnswer> answers = answerRepository
        .findAllByUserIdAndStatus(userId, AnswerStatus.DRAFT);

    SettingsSnapshot snapshot = settingService.getSettings();
    int countOpenTasksBySetting = snapshot.countTasksWithCoding() + snapshot.countTasksWithoutCoding();
    if (answers.isEmpty() && countOpenTasksBySetting != 0) {
      throw new DraftAnswerNotFoundException("There are no answers in DRAFT status to submit");
    }

    answers.forEach(OpenTaskAnswer::submit);
    log.info("User answers submitted: userId={}", userId);

    // Подписчики вызываются после коммита и в фоне: предварительная проверка занимает до минуты,
    // и кандидат не должен ждать её, нажав «сдать».
    events.publishEvent(new OpenTaskAnswersSubmittedEvent(
        answers.stream().map(OpenTaskAnswer::getId).toList()));
  }

  public OpenTaskAnswer getByIdOrThrow(Long id) {
    return answerRepository.findById(id)
        .orElseThrow(() -> new SubmissionNotFoundException("Submission not found"));
  }

  @Transactional(readOnly = true)
  public OpenTaskAnswerShortResponse getByAssignment(Long assignmentId, Long userId) {
    getOpenTaskAssignmentByIdAndUserIdOrThrow(assignmentId, userId);

    OpenTaskAnswer answer = answerRepository.findByCandidateTaskAssignmentIdAndStatusIn(assignmentId, List.of(AnswerStatus.DRAFT, AnswerStatus.SUBMITTED))
        .orElseThrow(() -> new SubmissionNotFoundException("Open task answer not found"));

    return answerMapper.toShortResponse(answer, fileService.getFiles(FileEntityType.SUBMISSION, answer.getId()));
  }

  @Transactional(readOnly = true)
  public List<OpenTaskAnswer> getSubmittedAnswersForReview(Long candidateId) {
    return answerRepository.findAllByUserIdAndStatus(
        candidateId,
        AnswerStatus.SUBMITTED
    );
  }

  private OpenTaskAnswerShortResponse create(OpenTaskAnswerRequest request, User user, CandidateTaskAssignment assignment) {
    OpenTaskAnswer answer = answerRepository.save(new OpenTaskAnswer(assignment));

    List<File> files = processFiles(answer.getId(), request.files(), user, assignment.getOpenTask());

    log.info(
        "Open task answer created: answerId={}, assignmentId={}, userId={}",
        answer.getId(),
        assignment.getId(),
        user.getId()
    );

    return answerMapper.toShortResponse(answer, files);
  }

  private OpenTaskAnswerShortResponse restore(OpenTaskAnswerRequest request, User user, OpenTaskAnswer answer, CandidateTaskAssignment assignment) {
    if (answer.getStatus() != AnswerStatus.DELETED) {
      throw new BusinessRuleSubmissionViolationException(
          "Answer for this task assignment already exists"
      );
    }

    answer.setStatus(AnswerStatus.DRAFT);

    return update(request, user, answer, assignment);
  }

  private OpenTaskAnswerShortResponse update(OpenTaskAnswerRequest request, User user, OpenTaskAnswer answer, CandidateTaskAssignment assignment) {
    List<File> oldFiles = fileService.deleteFileRecords(FileEntityType.SUBMISSION, answer.getId());
    List<File> newFiles = processFiles(answer.getId(), request.files(), user, assignment.getOpenTask());
    fileService.deleteObjectsAfterCommit(oldFiles);

    log.info(
        "Open task answer updated: answerId={}, userId={}",
        answer.getId(),
        user.getId()
    );

    return answerMapper.toShortResponse(answer, newFiles);
  }

  private CandidateTaskAssignment getOpenTaskAssignmentByIdAndUserIdOrThrow(Long assignmentId, Long userId) {
    return assignmentRepository.findByIdAndAccountUserId(assignmentId, userId)
        .orElseThrow(() -> new CandidateTaskAssignmentNotFoundException(assignmentId));
  }

  private List<File> processFiles(Long answerId, List<MultipartFile> files, User user, OpenTask task) {
    submissionFilesValidator.validateCountAndTypeOfSubmissionFiles(files, task.getWithCoding());

    return files.stream()
        .map(file -> fileService.uploadSubmissionFile(
            answerId,
            task.getId(),
            file,
            user
        )).toList();
  }
}
