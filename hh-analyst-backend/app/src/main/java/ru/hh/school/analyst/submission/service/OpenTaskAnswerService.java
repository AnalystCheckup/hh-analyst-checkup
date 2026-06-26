package ru.hh.school.analyst.submission.service;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import ru.hh.school.analyst.candidate.entity.Role;
import ru.hh.school.analyst.candidate.entity.User;
import ru.hh.school.analyst.candidate.service.UserService;
import ru.hh.school.analyst.storage.entity.File;
import ru.hh.school.analyst.storage.entity.FileEntityType;
import ru.hh.school.analyst.storage.service.FileService;
import ru.hh.school.analyst.submission.exception.BusinessRuleSubmissionViolationException;
import ru.hh.school.analyst.submission.exception.SubmissionNotFoundException;
import ru.hh.school.analyst.submission.dto.OpenTaskAnswerCreateRequest;
import ru.hh.school.analyst.submission.dto.OpenTaskAnswerShortResponse;
import ru.hh.school.analyst.submission.entity.AnswerStatus;
import ru.hh.school.analyst.submission.entity.OpenTaskAnswer;
import ru.hh.school.analyst.submission.repository.OpenTaskAnswerRepository;
import ru.hh.school.analyst.task.entity.OpenTask;
import ru.hh.school.analyst.task.service.OpenTaskService;

import java.util.List;

@Service
public class OpenTaskAnswerService {
  private static final Logger log = LoggerFactory.getLogger(OpenTaskAnswerService.class);
  private final OpenTaskAnswerRepository answerRepository;
  private final FileService fileService;
  private final UserService userService;
  private final OpenTaskService openTaskService;
  private final Integer maxCountAnswers;

  public OpenTaskAnswerService(OpenTaskAnswerRepository openTaskAnswerRepository, FileService fileService, UserService userService, OpenTaskService openTaskService, @Value("${app.max-count-answers:2}") Integer maxCountAnswers) {
    this.answerRepository = openTaskAnswerRepository;
    this.fileService = fileService;
    this.userService = userService;
    this.openTaskService = openTaskService;
    this.maxCountAnswers = maxCountAnswers;
  }

  @Transactional
  public OpenTaskAnswerShortResponse create(OpenTaskAnswerCreateRequest request, Long userId) {
    // проверка назначения задания пользователю

    User user = userService.getByIdOrThrow(userId);
    OpenTask openTask = openTaskService.getByIdOrThrow(request.openTaskId());

    int answerCount = answerRepository.countByOpenTaskIdAndAccountUserId(request.openTaskId(), userId);
    if (answerCount >= maxCountAnswers) throw new BusinessRuleSubmissionViolationException(String.format("You can't attach more than %d answers", maxCountAnswers));

    File file = fileService.uploadFileEntity(FileEntityType.SUBMISSION, null, request.file(), user);

    OpenTaskAnswer answer = new OpenTaskAnswer(openTask, user, file);
    OpenTaskAnswer savedAnswer = answerRepository.save(answer);

    file.setEntityId(savedAnswer.getId());

    log.info("Open task answer created: openTaskId={}, userId={}", request.openTaskId(), userId);
    return OpenTaskAnswerShortResponse.from(savedAnswer);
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
        .map(OpenTaskAnswerShortResponse::from)
        .toList();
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
    if (!answer.getAccountUser().getId().equals(userId)) {
      throw new AccessDeniedException("Access denied: answer does not belong to user");
    }
  }
}
