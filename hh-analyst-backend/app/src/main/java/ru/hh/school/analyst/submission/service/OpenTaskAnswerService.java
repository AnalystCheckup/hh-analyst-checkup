package ru.hh.school.analyst.submission.service;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import ru.hh.school.analyst.assignment.entity.CandidateTaskAssignment;
import ru.hh.school.analyst.assignment.service.CandidateTaskAssignmentService;
import ru.hh.school.analyst.candidate.entity.Role;
import ru.hh.school.analyst.candidate.entity.User;
import ru.hh.school.analyst.candidate.service.UserService;
import ru.hh.school.analyst.storage.dto.FileShortResponse;
import ru.hh.school.analyst.storage.entity.FileEntityType;
import ru.hh.school.analyst.storage.mapper.FileMapper;
import ru.hh.school.analyst.storage.service.FileService;
import ru.hh.school.analyst.submission.exception.BusinessRuleSubmissionViolationException;
import ru.hh.school.analyst.submission.exception.SubmissionNotFoundException;
import ru.hh.school.analyst.submission.dto.OpenTaskAnswerCreateRequest;
import ru.hh.school.analyst.submission.dto.OpenTaskAnswerShortResponse;
import ru.hh.school.analyst.submission.entity.AnswerStatus;
import ru.hh.school.analyst.submission.entity.OpenTaskAnswer;
import ru.hh.school.analyst.submission.repository.OpenTaskAnswerRepository;
import ru.hh.school.analyst.task.service.OpenTaskService;

import java.util.List;

@Service
public class OpenTaskAnswerService {
  private static final Logger log = LoggerFactory.getLogger(OpenTaskAnswerService.class);
  private final OpenTaskAnswerRepository answerRepository;
  private final CandidateTaskAssignmentService assignmentService;
  private final FileService fileService;
  private final FileMapper fileMapper;
  private final UserService userService;
  private final OpenTaskService openTaskService;

  public OpenTaskAnswerService(
      OpenTaskAnswerRepository answerRepository,
      CandidateTaskAssignmentService assignmentService,
      FileService fileService,
      FileMapper fileMapper,
      UserService userService,
      OpenTaskService openTaskService
  ) {
    this.answerRepository = answerRepository;
    this.assignmentService = assignmentService;
    this.fileService = fileService;
    this.fileMapper = fileMapper;
    this.userService = userService;
    this.openTaskService = openTaskService;
  }

  @Transactional
  public OpenTaskAnswerShortResponse create(OpenTaskAnswerCreateRequest request, Long userId) {
    CandidateTaskAssignment assignment = assignmentService.getByIdAndUserIdOrThrow(request.assignmentId(), userId);

    if (answerRepository.existsByCandidateTaskAssignmentId(assignment.getId())) {
      throw new BusinessRuleSubmissionViolationException("Answer for this task assignment already exists");
    }

    OpenTaskAnswer answer = new OpenTaskAnswer(assignment);
    OpenTaskAnswer savedAnswer = answerRepository.save(answer);

    log.info(
        "Open task answer created: answerId={}, assignmentId={}, userId={}",
        savedAnswer.getId(),
        assignment.getId(),
        userId
    );

    return OpenTaskAnswerShortResponse.from(savedAnswer, resolveFile(savedAnswer));
  }

  @Transactional(readOnly = true)
  public OpenTaskAnswerShortResponse getByAssignment(Long assignmentId, Long userId) {
    assignmentService.getByIdAndUserIdOrThrow(assignmentId, userId);

    OpenTaskAnswer answer = answerRepository.findByCandidateTaskAssignmentId(assignmentId)
        .orElseThrow(() -> new SubmissionNotFoundException("Open task answer not found"));

    return OpenTaskAnswerShortResponse.from(answer, resolveFile(answer));
  }

  @Transactional(readOnly = true)
  public List<OpenTaskAnswerShortResponse> getAnswers(Long userId, Long openTaskId, AnswerStatus status) {
    if (userId != null) {
      userService.getByIdOrThrow(userId);
    }
    if (openTaskId != null) {
      openTaskService.getByIdOrThrow(openTaskId);
    }
    return answerRepository.findByFilters(userId, openTaskId, status)
        .stream()
        .map(answer -> OpenTaskAnswerShortResponse.from(answer, resolveFile(answer)))
        .toList();
  }

  // TODO: SHKO-79 -- OpenTaskAnswer больше не связан с File напрямую (SHKO-100 убрал file_id
  // и саму загрузку файла из create()). Ищем файл по entity_type=SUBMISSION/entity_id=answer.id,
  // на данный момент это будет всегда null, пока загрузка файла для ответа не будет восстановлена
  // отдельной задачей.
  private FileShortResponse resolveFile(OpenTaskAnswer answer) {
    return fileService.getFileEntities(FileEntityType.SUBMISSION, answer.getId()).stream()
        .findFirst()
        .map(fileMapper::toShortResponse)
        .orElse(null);
  }

  @Transactional
  public void delete(Long answerId, Long userId) {
    OpenTaskAnswer answer = getByIdOrThrow(answerId);
    checkAccess(userId, answer);

    if (answer.getStatus() != AnswerStatus.DRAFT) {
      throw new BusinessRuleSubmissionViolationException("Only tasks with DRAFT status can be deleted.");
    }

    answer.delete();
    log.info("Open task answer deleted: answerId={}", answerId);
  }

  @Transactional
  public void submitAllAnswers(Long userId) {
    userService.getByIdOrThrow(userId);

    List<OpenTaskAnswer> answers = answerRepository
        .findByFilters(userId, null, AnswerStatus.DRAFT);

    answers.forEach(OpenTaskAnswer::submit);
    log.info("User answers submitted: userId={}", userId);
  }

  public OpenTaskAnswer getByIdOrThrow(Long id) {
    return answerRepository.findById(id)
        .orElseThrow(() -> new SubmissionNotFoundException("Submission not found"));
  }

  private void checkAccess(Long userId, OpenTaskAnswer answer) {
    User user = userService.getByIdOrThrow(userId);
    if (user.getRole() == Role.ADMIN) {
      return;
    }

    Long answerOwnerId = answer.getCandidateTaskAssignment().getAccountUser().getId();

    if (!answerOwnerId.equals(userId)) {
      throw new AccessDeniedException("Access denied: answer does not belong to user");
    }
  }
}
