package ru.hh.school.analyst.submission.service;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;
import ru.hh.school.analyst.assignment.entity.CandidateTaskAssignment;
import ru.hh.school.analyst.assignment.service.CandidateTaskAssignmentService;
import ru.hh.school.analyst.candidate.entity.User;
import ru.hh.school.analyst.candidate.service.UserService;
import ru.hh.school.analyst.storage.entity.File;
import ru.hh.school.analyst.storage.entity.FileEntityType;
import ru.hh.school.analyst.storage.service.FileService;
import ru.hh.school.analyst.submission.exception.BusinessRuleSubmissionViolationException;
import ru.hh.school.analyst.submission.exception.DraftAnswerNotFoundException;
import ru.hh.school.analyst.submission.exception.SubmissionNotFoundException;
import ru.hh.school.analyst.submission.dto.OpenTaskAnswerRequest;
import ru.hh.school.analyst.submission.dto.OpenTaskAnswerShortResponse;
import ru.hh.school.analyst.submission.entity.AnswerStatus;
import ru.hh.school.analyst.submission.entity.OpenTaskAnswer;
import ru.hh.school.analyst.submission.mapper.AnswerMapper;
import ru.hh.school.analyst.submission.repository.OpenTaskAnswerRepository;
import ru.hh.school.analyst.task.entity.OpenTask;

import java.util.List;

@Service
public class OpenTaskAnswerService {
  private static final Logger log = LoggerFactory.getLogger(OpenTaskAnswerService.class);
  private final OpenTaskAnswerRepository answerRepository;
  private final CandidateTaskAssignmentService assignmentService;
  private final FileService fileService;
  private final UserService userService;
  private final AnswerMapper answerMapper;
  private final Integer maxFilesWithCoding;
  private final Integer maxFilesWithoutCoding;

  public OpenTaskAnswerService(OpenTaskAnswerRepository answerRepository, CandidateTaskAssignmentService assignmentService,
                               FileService fileService, UserService userService, AnswerMapper answerMapper,
                               @Value("${app.answer.max-count-files.with-coding:2}") Integer maxFilesWithCoding,
                               @Value("${app.answer.max-count-files.without-coding:1}")Integer maxFilesWithoutCoding) {
    this.answerRepository = answerRepository;
    this.assignmentService = assignmentService;
    this.fileService = fileService;
    this.userService = userService;
    this.answerMapper = answerMapper;
    this.maxFilesWithCoding = maxFilesWithCoding;
    this.maxFilesWithoutCoding = maxFilesWithoutCoding;
  }

  @Transactional
  public OpenTaskAnswerShortResponse createOrRestore(OpenTaskAnswerRequest request, Long userId) {
    CandidateTaskAssignment assignment =
        assignmentService.getOpenTaskByIdAndUserIdOrThrow(request.assignmentId(), userId);
    User user = userService.getByIdOrThrow(userId);

    return answerRepository.findByCandidateTaskAssignmentId(assignment.getId())
        .map(answer -> restore(request, user, answer, assignment))
        .orElseGet(() -> create(request, user, assignment));
  }

  @Transactional
  public OpenTaskAnswerShortResponse update(OpenTaskAnswerRequest request, Long userId) {
    CandidateTaskAssignment assignment = assignmentService.getOpenTaskByIdAndUserIdOrThrow(request.assignmentId(), userId);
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
    assignmentService.getOpenTaskByIdAndUserIdOrThrow(answer.getCandidateTaskAssignment().getId(), userId);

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
    userService.getByIdOrThrow(userId);

    List<OpenTaskAnswer> answers = answerRepository
        .findAllByUserIdAndStatus(userId, AnswerStatus.DRAFT);

    if (answers.isEmpty()) {
      throw new DraftAnswerNotFoundException("There are no answers in DRAFT status to submit");
    }

    answers.forEach(OpenTaskAnswer::submit);
    log.info("User answers submitted: userId={}", userId);
  }

  public OpenTaskAnswer getByIdOrThrow(Long id) {
    return answerRepository.findById(id)
        .orElseThrow(() -> new SubmissionNotFoundException("Submission not found"));
  }

  @Transactional(readOnly = true)
  public OpenTaskAnswerShortResponse getByAssignment(Long assignmentId, Long userId) {
    assignmentService.getOpenTaskByIdAndUserIdOrThrow(assignmentId, userId);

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

  private void validateAnswerFiles(List<MultipartFile> files, OpenTask task) {
    if (files == null || files.isEmpty()) {
      throw new BusinessRuleSubmissionViolationException("No files in answer");
    }
    if (task.getWithCoding() && files.size() > maxFilesWithCoding) {
      throw new BusinessRuleSubmissionViolationException("Too many files in answer to task with coding");
    }
    if (!task.getWithCoding() && files.size() > maxFilesWithoutCoding)  {
      throw new BusinessRuleSubmissionViolationException("Too many files in answer to task without coding");
    }
  }

  private List<File> processFiles(Long answerId, List<MultipartFile> files, User user, OpenTask task) {
    validateAnswerFiles(files, task);

    return files.stream()
        .map(file -> fileService.uploadFile(
            FileEntityType.SUBMISSION,
            answerId,
            file,
            user
        )).toList();
  }
}
