package ru.hh.school.analyst.submission.service;

import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;
import ru.hh.school.analyst.candidate.entity.Role;
import ru.hh.school.analyst.candidate.entity.User;
import ru.hh.school.analyst.storage.dto.FileResponse;
import ru.hh.school.analyst.storage.entity.File;
import ru.hh.school.analyst.storage.entity.FileEntityType;
import ru.hh.school.analyst.storage.mapper.FileMapper;
import ru.hh.school.analyst.storage.service.FileService;
import ru.hh.school.analyst.submission.entity.AnswerStatus;
import ru.hh.school.analyst.submission.entity.OpenTaskAnswer;
import ru.hh.school.analyst.submission.exception.BusinessRuleSubmissionViolationException;

import java.util.List;

@Service
public class OpenTaskAnswerFileService {

  private final OpenTaskAnswerService answerService;
  private final FileService fileService;
  private final FileMapper fileMapper;

  public OpenTaskAnswerFileService(OpenTaskAnswerService answerService, FileService fileService, FileMapper fileMapper) {
    this.answerService = answerService;
    this.fileService = fileService;
    this.fileMapper = fileMapper;
  }

  @Transactional(readOnly = true)
  public List<FileResponse> getFiles(Long answerId, User user) {
    OpenTaskAnswer answer = answerService.getByIdOrThrow(answerId);

    checkReadAccess(answer, user);

    return fileService.getFiles(FileEntityType.SUBMISSION, answerId)
        .stream()
        .map(fileMapper::toResponse)
        .toList();
  }

  @Transactional
  public FileResponse upload(Long answerId, MultipartFile file, User user) {
    OpenTaskAnswer answer = answerService.getByIdOrThrow(answerId);

    checkOwnerAccess(answer, user);
    validateAnswerIsDraft(answer);

    File savedFile = fileService.uploadFile(FileEntityType.SUBMISSION, answerId, file, user);

    return fileMapper.toResponse(savedFile);
  }

  @Transactional
  public void delete(Long answerId, Long fileId, User user) {
    OpenTaskAnswer answer = answerService.getByIdOrThrow(answerId);

    checkOwnerAccess(answer, user);
    validateAnswerIsDraft(answer);

    fileService.deleteFile(FileEntityType.SUBMISSION, answerId, fileId);
  }

  private void checkReadAccess(OpenTaskAnswer answer, User user) {
    if (user == null) {
      throw new AccessDeniedException("Authentication required");
    }

    if (user.getRole() == Role.ADMIN) {
      return;
    }

    checkOwnerAccess(answer, user);
  }

  private void checkOwnerAccess(OpenTaskAnswer answer, User user) {
    if (user == null) {
      throw new AccessDeniedException("Authentication required");
    }

    Long ownerId = answer.getCandidateTaskAssignment().getAccountUser().getId();

    if (!ownerId.equals(user.getId())) {
      throw new AccessDeniedException("Access denied: answer does not belong to user");
    }
  }

  private void validateAnswerIsDraft(OpenTaskAnswer answer) {
    if (answer.getStatus() != AnswerStatus.DRAFT) {
      throw new BusinessRuleSubmissionViolationException("Files can be changed only for DRAFT answers");
    }
  }
}
