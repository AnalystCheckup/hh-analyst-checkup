package ru.hh.school.analyst.task.service;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;
import ru.hh.school.analyst.assignment.service.CandidateTaskAssignmentService;
import ru.hh.school.analyst.candidate.entity.Role;
import ru.hh.school.analyst.candidate.entity.User;
import ru.hh.school.analyst.storage.dto.FileResponse;
import ru.hh.school.analyst.storage.entity.File;
import ru.hh.school.analyst.storage.entity.FileEntityType;
import ru.hh.school.analyst.storage.mapper.FileMapper;
import ru.hh.school.analyst.storage.service.FileService;

import java.util.List;

@Service
public class OpenTaskFileService {

  private final FileService fileService;
  private final FileMapper fileMapper;
  private final OpenTaskService openTaskService;
  private final CandidateTaskAssignmentService assignmentService;

  public OpenTaskFileService(
      FileService fileService,
      FileMapper fileMapper,
      OpenTaskService openTaskService,
      CandidateTaskAssignmentService assignmentService
  ) {
    this.fileService = fileService;
    this.fileMapper = fileMapper;
    this.openTaskService = openTaskService;
    this.assignmentService = assignmentService;
  }

  @Transactional(readOnly = true)
  public List<FileResponse> getFiles(Long taskId, User user) {
    ensureCanViewFiles(taskId, user);

    return fileService.getFiles(FileEntityType.TASK, taskId).stream()
        .map(fileMapper::toResponse)
        .toList();
  }

  @Transactional
  public FileResponse upload(Long taskId, MultipartFile file, User admin) {
    openTaskService.ensureOpenTaskIsDraft(taskId);
    File uploadedFile = fileService.uploadFile(FileEntityType.TASK, taskId, file, admin);
    return fileMapper.toResponse(uploadedFile);
  }

  @Transactional
  public void delete(Long taskId, Long fileId) {
    openTaskService.ensureOpenTaskIsDraft(taskId);
    fileService.deleteFile(FileEntityType.TASK, taskId, fileId);
  }

  private void ensureCanViewFiles(Long taskId, User user) {
    if (user.getRole() == Role.ADMIN) {
      openTaskService.getByIdOrThrow(taskId);
      return;
    }

    openTaskService.getPublishedOpenTaskByIdOrThrow(taskId);
    assignmentService.getAssignmentByOpenTaskIdAndUserIdOrThrow(taskId, user.getId());
  }
}
